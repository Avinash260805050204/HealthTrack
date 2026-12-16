import React, { useCallback, useEffect, useState } from 'react';
import { symptomApi } from './api/client';
import { Header } from './components/Header';
import { KpiCards } from './components/KpiCards';
import { SymptomForm } from './components/SymptomForm';
import { TrendChart } from './components/TrendChart';
import { SymptomHistoryTable } from './components/SymptomHistoryTable';

const SEVERITY_RANGE_MAP = {
  mild: { minSeverity: 1, maxSeverity: 3 },
  moderate: { minSeverity: 4, maxSeverity: 6 },
  high: { minSeverity: 7, maxSeverity: 10 },
};

export default function App() {
  const [apiOnline, setApiOnline] = useState(false);

  const [patientId, setPatientId] = useState('patient-001');
  const [patients, setPatients] = useState(['patient-001']);

  const [symptoms, setSymptoms] = useState([]);
  const [totalSymptoms, setTotalSymptoms] = useState(0);
  const [loadingTable, setLoadingTable] = useState(true);

  const [trends, setTrends] = useState(null);
  const [windowDays, setWindowDays] = useState(30);
  const [loadingTrends, setLoadingTrends] = useState(true);

  const [sortBy, setSortBy] = useState('recorded_at');
  const [sortOrder, setSortOrder] = useState('asc');
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState(null);

  const checkServiceHealth = useCallback(async () => {
    try {
      const coreRes = await symptomApi.getHealth();
      setApiOnline(coreRes?.status === 'ok');
    } catch {
      setApiOnline(false);
    }
  }, []);

  const fetchPatients = useCallback(async () => {
    try {
      const data = await symptomApi.listPatients();
      if (Array.isArray(data?.patients) && data.patients.length > 0) {
        setPatients(data.patients);
      }
    } catch {
      // Non-blocking: default patient-001 remains selectable
    }
  }, []);

  const fetchSymptoms = useCallback(async () => {
    setLoadingTable(true);
    try {
      const range = SEVERITY_RANGE_MAP[severityFilter] || {};
      const data = await symptomApi.listByPatient(patientId, {
        sortBy,
        sortOrder,
        search: search.trim() || undefined,
        ...range,
      });
      setSymptoms(data.items || []);
      setTotalSymptoms(data.total ?? 0);
      setApiOnline(true);
    } catch (err) {
      setApiOnline(false);
      setBanner({ type: 'error', message: `Failed to load symptoms: ${err.message}` });
    } finally {
      setLoadingTable(false);
    }
  }, [patientId, sortBy, sortOrder, search, severityFilter]);

  const fetchTrends = useCallback(async () => {
    setLoadingTrends(true);
    try {
      const data = await symptomApi.getTrends(windowDays, patientId);
      setTrends(data);
    } catch (err) {
      setBanner({ type: 'error', message: `Failed to load trend chart: ${err.message}` });
    } finally {
      setLoadingTrends(false);
    }
  }, [windowDays, patientId]);

  useEffect(() => {
    checkServiceHealth();
    fetchPatients();
  }, [checkServiceHealth, fetchPatients]);

  useEffect(() => {
    fetchSymptoms();
  }, [fetchSymptoms]);

  useEffect(() => {
    fetchTrends();
  }, [fetchTrends]);

  const refreshAll = async () => {
    await Promise.all([fetchPatients(), fetchSymptoms(), fetchTrends(), checkServiceHealth()]);
  };

  const handleCreateSymptom = async (payload) => {
    setSubmitting(true);
    setBanner(null);
    try {
      const created = await symptomApi.create(payload);
      if (payload.patient_id && payload.patient_id !== patientId) {
        setPatientId(payload.patient_id);
      }
      setBanner({
        type: 'success',
        message: created?.message || 'Symptom entry logged successfully.',
      });
      await refreshAll();
      return { ok: true };
    } catch (err) {
      setBanner({ type: 'error', message: `Submission failed: ${err.message}` });
      return { ok: false, error: err.message };
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSymptom = async (id) => {
    setBanner(null);
    try {
      await symptomApi.remove(id);
      setBanner({ type: 'success', message: `Removed symptom entry #${id}.` });
      await refreshAll();
    } catch (err) {
      setBanner({ type: 'error', message: err.message });
    }
  };

  const handleSortChange = (column) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  return (
    <div className="app-shell">
      <Header
        apiOnline={apiOnline}
        patientId={patientId}
        patients={patients}
        onPatientChange={setPatientId}
      />

      <main className="main-content">
        {banner && (
          <div className={`banner ${banner.type}`} role={banner.type === 'error' ? 'alert' : 'status'}>
            <span>{banner.message}</span>
            <button
              type="button"
              className="banner-close"
              onClick={() => setBanner(null)}
              aria-label="Dismiss notification"
            >
              &times;
            </button>
          </div>
        )}

        <KpiCards summary={trends?.summary} windowDays={windowDays} />

        <div className="dashboard-grid">
          <div className="stack-col">
            <SymptomForm
              activePatientId={patientId}
              onSubmit={handleCreateSymptom}
              submitting={submitting}
            />
          </div>

          <div className="stack-col">
            <TrendChart
              trends={trends}
              windowDays={windowDays}
              onWindowChange={setWindowDays}
              loading={loadingTrends}
            />
            <SymptomHistoryTable
              patientId={patientId}
              symptoms={symptoms}
              total={totalSymptoms}
              loading={loadingTable}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSortChange={handleSortChange}
              search={search}
              onSearchChange={setSearch}
              severityFilter={severityFilter}
              onSeverityFilterChange={setSeverityFilter}
              onDelete={handleDeleteSymptom}
            />
          </div>
        </div>
      </main>

      <footer className="footer-note">
        HealthTrack is a personal symptom-tracking and informational trend visualization tool for patients and healthcare providers.
      </footer>
    </div>
  );
}
