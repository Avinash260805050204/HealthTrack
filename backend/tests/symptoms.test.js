import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createSymptomService } from '../src/services/symptomService.js';
import { NotFoundError } from '../src/utils/errors.js';

const buildMockSymptomService = () => {
  let nextId = 4;
  const rows = [
    {
      id: 1,
      patient_id: 'patient-001',
      description: 'Mild tension headache behind the eyes',
      severity: 3,
      recorded_at: '2026-12-15T10:00:00.000Z',
      created_at: '2026-12-15T10:00:00.000Z',
      updated_at: '2026-12-15T10:00:00.000Z',
    },
    {
      id: 2,
      patient_id: 'patient-001',
      description: 'Sudden severe migraine with visual aura',
      severity: 9,
      recorded_at: '2026-12-16T08:00:00.000Z',
      created_at: '2026-12-16T08:00:00.000Z',
      updated_at: '2026-12-16T08:00:00.000Z',
    },
    {
      id: 3,
      patient_id: 'patient-002',
      description: 'Seasonal allergy sneezing',
      severity: 2,
      recorded_at: '2026-12-16T09:00:00.000Z',
      created_at: '2026-12-16T09:00:00.000Z',
      updated_at: '2026-12-16T09:00:00.000Z',
    },
  ];

  return {
    async listPatients() {
      return [...new Set(rows.map((r) => r.patient_id))].sort();
    },
    async listSymptoms({
      patientId,
      sortBy = 'recorded_at',
      sortOrder = 'asc',
      minSeverity,
      search,
    } = {}) {
      let filtered = [...rows];
      if (patientId) {
        filtered = filtered.filter((r) => r.patient_id === patientId);
      }
      if (minSeverity !== undefined) {
        filtered = filtered.filter((r) => r.severity >= minSeverity);
      }
      if (search) {
        filtered = filtered.filter((r) =>
          r.description.toLowerCase().includes(search.toLowerCase())
        );
      }
      filtered.sort((a, b) => {
        const cmp =
          sortBy === 'severity'
            ? a.severity - b.severity
            : Date.parse(a[sortBy]) - Date.parse(b[sortBy]);
        return sortOrder === 'asc' ? cmp : -cmp;
      });
      return { items: filtered, total: filtered.length, limit: 100, offset: 0 };
    },
    async getSymptomById(id) {
      const found = rows.find((r) => r.id === id);
      if (!found) throw new NotFoundError(`Symptom entry #${id} was not found.`);
      return found;
    },
    async createSymptom({ patient_id, description, severity, recorded_at }) {
      const entry = {
        id: nextId++,
        patient_id,
        description,
        severity,
        recorded_at: recorded_at || new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      rows.push(entry);
      return entry;
    },
    async updateSymptom(id, patch) {
      const found = rows.find((r) => r.id === id);
      if (!found) throw new NotFoundError(`Symptom entry #${id} was not found.`);
      Object.assign(found, patch, { updated_at: new Date().toISOString() });
      return found;
    },
    async deleteSymptom(id) {
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) throw new NotFoundError(`Symptom entry #${id} was not found.`);
      rows.splice(idx, 1);
      return { deletedId: id };
    },
    async getSeverityTrends({ days = 30, patientId = null } = {}) {
      const matching = patientId ? rows.filter((r) => r.patient_id === patientId) : rows;
      return {
        patientId,
        windowDays: days,
        daily: [
          { date: '2026-12-15', avg_severity: 3, max_severity: 3, min_severity: 3, entry_count: 1 },
          { date: '2026-12-16', avg_severity: 9, max_severity: 9, min_severity: 9, entry_count: 1 },
        ],
        summary: {
          total_entries: matching.length,
          avg_severity: 6,
          peak_severity: 9,
          lowest_severity: 3,
          high_severity_count: 1,
        },
      };
    },
  };
};

test('GET /api/patients/:patientId/symptoms returns patient logs sorted in ascending order by timestamp', async () => {
  const app = createApp({
    symptomService: buildMockSymptomService(),
    checkDb: async () => true,
  });

  const res = await request(app).get('/api/patients/patient-001/symptoms');
  assert.equal(res.status, 200);
  assert.equal(res.body.patientId, 'patient-001');
  assert.equal(res.body.items.length, 2);
  assert.equal(res.body.items[0].id, 1);
  assert.equal(res.body.items[1].id, 2);
  assert.ok(Date.parse(res.body.items[0].recorded_at) < Date.parse(res.body.items[1].recorded_at));
});

test('POST /api/symptoms validates patient_id, non-empty description, severity (1-10), and timestamp', async () => {
  const app = createApp({
    symptomService: buildMockSymptomService(),
    checkDb: async () => true,
  });

  const missingPatient = await request(app)
    .post('/api/symptoms')
    .send({ description: 'Persistent cough', severity: 4 });
  assert.equal(missingPatient.status, 400);
  assert.equal(missingPatient.body.error, 'VALIDATION_ERROR');

  const badSeverityHigh = await request(app)
    .post('/api/symptoms')
    .send({ patient_id: 'patient-001', description: 'Persistent cough', severity: 11 });
  assert.equal(badSeverityHigh.status, 400);
  assert.equal(badSeverityHigh.body.error, 'VALIDATION_ERROR');

  const badSeverityLow = await request(app)
    .post('/api/symptoms')
    .send({ patient_id: 'patient-001', description: 'Persistent cough', severity: 0 });
  assert.equal(badSeverityLow.status, 400);

  const emptyDescription = await request(app)
    .post('/api/symptoms')
    .send({ patient_id: 'patient-001', description: '   ', severity: 5 });
  assert.equal(emptyDescription.status, 400);
  assert.equal(emptyDescription.body.error, 'VALIDATION_ERROR');

  const badTimestamp = await request(app)
    .post('/api/symptoms')
    .send({ patient_id: 'patient-001', description: 'Mild fever', severity: 4, recorded_at: 'not-a-date' });
  assert.equal(badTimestamp.status, 400);

  const valid = await request(app)
    .post('/api/symptoms')
    .send({
      patient_id: 'patient-001',
      description: 'Mild cough after cold air',
      severity: 4,
      recorded_at: '2026-12-16T09:30:00.000Z',
    });
  assert.equal(valid.status, 201);
  assert.equal(valid.body.message, 'Symptom entry logged successfully.');
  assert.equal(valid.body.patient_id, 'patient-001');
  assert.equal(valid.body.severity, 4);
});

test('GET /api/symptoms/:id returns 404 for missing entry and 400 for non-numeric id', async () => {
  const app = createApp({
    symptomService: buildMockSymptomService(),
    checkDb: async () => true,
  });

  const invalidId = await request(app).get('/api/symptoms/abc');
  assert.equal(invalidId.status, 400);

  const missing = await request(app).get('/api/symptoms/999');
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error, 'NOT_FOUND');
});

test('GET /api/symptoms/trends and DELETE /api/symptoms/:id work cleanly', async () => {
  const app = createApp({
    symptomService: buildMockSymptomService(),
    checkDb: async () => true,
  });

  const trendsRes = await request(app).get('/api/symptoms/trends?days=30&patientId=patient-001');
  assert.equal(trendsRes.status, 200);
  assert.equal(trendsRes.body.windowDays, 30);
  assert.equal(trendsRes.body.patientId, 'patient-001');
  assert.equal(trendsRes.body.daily.length, 2);

  const delRes = await request(app).delete('/api/symptoms/1');
  assert.equal(delRes.status, 200);
  assert.equal(delRes.body.deletedId, 1);

  const removedAiRoute = await request(app).get('/api/ai/health');
  assert.equal(removedAiRoute.status, 404);
});

test('createSymptomService uses parameterized queries without string interpolation of user values', async () => {
  const capturedCalls = [];
  const mockDb = {
    async query(sql, params) {
      capturedCalls.push({ sql, params });
      if (sql.includes('COUNT(*)')) return { rows: [{ total: 0 }] };
      return { rows: [] };
    },
    async withTransaction(fn) {
      return fn({ query: mockDb.query });
    },
  };

  const svc = createSymptomService(mockDb);
  const maliciousSearch = "'; DROP TABLE symptoms; --";
  const maliciousPatient = "patient-001' OR '1'='1";
  await svc.listSymptoms({
    patientId: maliciousPatient,
    sortBy: 'severity',
    sortOrder: 'asc',
    search: maliciousSearch,
    minSeverity: 3,
  });

  const dataQuery = capturedCalls.find((c) => c.sql.includes('ORDER BY'));
  assert.ok(dataQuery);
  assert.equal(dataQuery.sql.includes('DROP TABLE'), false);
  assert.ok(dataQuery.params.includes(maliciousPatient));
  assert.ok(dataQuery.params.includes(`%${maliciousSearch}%`));
  assert.ok(dataQuery.sql.includes('ORDER BY s.severity ASC'));
});
