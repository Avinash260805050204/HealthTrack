import { query, withTransaction } from '../db/pool.js';
import { NotFoundError } from '../utils/errors.js';

const SORT_COLUMNS = Object.freeze({
  recorded_at: 's.recorded_at',
  severity: 's.severity',
  created_at: 's.created_at',
});

const SORT_DIRECTIONS = Object.freeze({
  asc: 'ASC',
  desc: 'DESC',
});

const BASE_SELECT = `
  SELECT
    s.id,
    s.patient_id,
    s.description,
    s.severity,
    s.recorded_at,
    s.created_at,
    s.updated_at
  FROM symptoms s
`;

export const createSymptomService = (db = { query, withTransaction }) => ({
  async listPatients() {
    const result = await db.query(
      'SELECT DISTINCT patient_id FROM symptoms ORDER BY patient_id ASC'
    );
    return result.rows.map((r) => r.patient_id);
  },

  async listSymptoms({
    patientId,
    sortBy = 'recorded_at',
    sortOrder = 'asc',
    minSeverity,
    maxSeverity,
    search,
    limit = 100,
    offset = 0,
  } = {}) {
    const conditions = [];
    const params = [];

    if (patientId) {
      params.push(patientId);
      conditions.push(`s.patient_id = $${params.length}`);
    }
    if (minSeverity !== undefined) {
      params.push(minSeverity);
      conditions.push(`s.severity >= $${params.length}`);
    }
    if (maxSeverity !== undefined) {
      params.push(maxSeverity);
      conditions.push(`s.severity <= $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`s.description ILIKE $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderColumn = SORT_COLUMNS[sortBy] || SORT_COLUMNS.recorded_at;
    const orderDirection = SORT_DIRECTIONS[sortOrder] || SORT_DIRECTIONS.asc;

    const countSql = `
      SELECT COUNT(*)::int AS total
      FROM symptoms s
      ${whereClause}
    `;
    const countResult = await db.query(countSql, params);
    const total = countResult.rows[0]?.total ?? 0;

    const dataParams = [...params, limit, offset];
    const dataSql = `
      ${BASE_SELECT}
      ${whereClause}
      ORDER BY ${orderColumn} ${orderDirection}, s.id ${orderDirection}
      LIMIT $${dataParams.length - 1}
      OFFSET $${dataParams.length}
    `;
    const dataResult = await db.query(dataSql, dataParams);

    return {
      items: dataResult.rows,
      total,
      limit,
      offset,
    };
  },

  async getSymptomById(id) {
    const result = await db.query(`${BASE_SELECT} WHERE s.id = $1`, [id]);
    if (result.rows.length === 0) {
      throw new NotFoundError(`Symptom entry #${id} was not found.`);
    }
    return result.rows[0];
  },

  async createSymptom({ patient_id, description, severity, recorded_at }) {
    const insertSql = `
      INSERT INTO symptoms (patient_id, description, severity, recorded_at)
      VALUES ($1, $2, $3, COALESCE($4::timestamptz, NOW()))
      RETURNING id, patient_id, description, severity, recorded_at, created_at, updated_at
    `;
    const result = await db.query(insertSql, [
      patient_id,
      description,
      severity,
      recorded_at ?? null,
    ]);
    return result.rows[0];
  },

  async updateSymptom(id, { patient_id, description, severity, recorded_at }) {
    const updates = [];
    const params = [];

    if (patient_id !== undefined) {
      params.push(patient_id);
      updates.push(`patient_id = $${params.length}`);
    }
    if (description !== undefined) {
      params.push(description);
      updates.push(`description = $${params.length}`);
    }
    if (severity !== undefined) {
      params.push(severity);
      updates.push(`severity = $${params.length}`);
    }
    if (recorded_at !== undefined) {
      params.push(recorded_at);
      updates.push(`recorded_at = $${params.length}::timestamptz`);
    }

    params.push(id);
    const updateSql = `
      UPDATE symptoms
      SET ${updates.join(', ')}, updated_at = NOW()
      WHERE id = $${params.length}
      RETURNING id
    `;

    const result = await db.query(updateSql, params);
    if (result.rows.length === 0) {
      throw new NotFoundError(`Symptom entry #${id} was not found.`);
    }

    return this.getSymptomById(id);
  },

  async deleteSymptom(id) {
    const result = await db.query('DELETE FROM symptoms WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      throw new NotFoundError(`Symptom entry #${id} was not found.`);
    }
    return { deletedId: result.rows[0].id };
  },

  async getSeverityTrends({ days = 30, patientId } = {}) {
    const dailyParams = [days];
    let patientJoinFilter = '';
    let patientWhereFilter = '';

    if (patientId) {
      dailyParams.push(patientId);
      patientJoinFilter = `AND s.patient_id = $${dailyParams.length}`;
      patientWhereFilter = `AND s.patient_id = $${dailyParams.length}`;
    }

    const dailySql = `
      WITH date_series AS (
        SELECT generate_series(
          (CURRENT_DATE - ($1::int - 1) * INTERVAL '1 day')::date,
          CURRENT_DATE,
          INTERVAL '1 day'
        )::date AS day
      )
      SELECT
        to_char(ds.day, 'YYYY-MM-DD') AS date,
        ROUND(AVG(s.severity)::numeric, 2)::float AS avg_severity,
        MAX(s.severity)::int AS max_severity,
        MIN(s.severity)::int AS min_severity,
        COUNT(s.id)::int AS entry_count
      FROM date_series ds
      LEFT JOIN symptoms s
        ON s.recorded_at::date = ds.day
        ${patientJoinFilter}
      GROUP BY ds.day
      ORDER BY ds.day ASC
    `;

    const summarySql = `
      SELECT
        COUNT(s.id)::int AS total_entries,
        ROUND(AVG(s.severity)::numeric, 2)::float AS avg_severity,
        MAX(s.severity)::int AS peak_severity,
        MIN(s.severity)::int AS lowest_severity,
        COUNT(*) FILTER (WHERE s.severity >= 7)::int AS high_severity_count
      FROM symptoms s
      WHERE s.recorded_at >= (CURRENT_DATE - ($1::int - 1) * INTERVAL '1 day')
      ${patientWhereFilter}
    `;

    const [dailyRes, summaryRes] = await Promise.all([
      db.query(dailySql, dailyParams),
      db.query(summarySql, dailyParams),
    ]);

    return {
      patientId: patientId || null,
      windowDays: days,
      daily: dailyRes.rows,
      summary: summaryRes.rows[0] || {
        total_entries: 0,
        avg_severity: null,
        peak_severity: null,
        lowest_severity: null,
        high_severity_count: 0,
      },
    };
  },
});
