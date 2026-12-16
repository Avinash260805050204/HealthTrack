import React, { useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { getSeverityMeta, toLocalDateTimeInput } from '../utils/severity';

export function SymptomForm({ activePatientId, onSubmit, submitting }) {
  const [patientId, setPatientId] = useState(activePatientId || 'patient-001');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState(4);
  const [recordedAt, setRecordedAt] = useState(() => toLocalDateTimeInput());
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (activePatientId) {
      setPatientId(activePatientId);
    }
  }, [activePatientId]);

  const sevMeta = getSeverityMeta(severity);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const trimmedPatient = patientId.trim();
    const trimmedDesc = description.trim();

    if (!trimmedPatient) {
      setFormError('Patient ID is required.');
      return;
    }
    if (!trimmedDesc) {
      setFormError('Symptom description cannot be empty.');
      return;
    }

    const isoTimestamp = recordedAt ? new Date(recordedAt).toISOString() : new Date().toISOString();
    const result = await onSubmit({
      patient_id: trimmedPatient,
      description: trimmedDesc,
      severity: Number(severity),
      recorded_at: isoTimestamp,
    });

    if (result?.ok) {
      setDescription('');
      setSeverity(4);
      setRecordedAt(toLocalDateTimeInput());
    } else if (result?.error) {
      setFormError(result.error);
    }
  };

  return (
    <section className="card" aria-labelledby="log-symptom-heading">
      <div className="card-header">
        <div className="card-title-group">
          <PlusCircle size={18} color="#0d9488" />
          <div>
            <h2 id="log-symptom-heading" className="card-title">Log Symptom Entry</h2>
          </div>
        </div>
      </div>

      <form className="card-body" onSubmit={handleFormSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="symptom-patient-id">
            <span>Patient ID</span>
          </label>
          <input
            id="symptom-patient-id"
            className="input"
            type="text"
            maxLength={64}
            placeholder="e.g., patient-001"
            value={patientId}
            onChange={(e) => {
              setPatientId(e.target.value);
              if (formError) setFormError('');
            }}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="symptom-description">
            <span>Symptom Description</span>
            <span style={{ fontWeight: 500, color: '#64748b' }}>{description.trim().length}/1000</span>
          </label>
          <textarea
            id="symptom-description"
            className="textarea"
            rows={3}
            maxLength={1000}
            placeholder="e.g., Throbbing headache behind left eye with mild nausea..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (formError) setFormError('');
            }}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="symptom-severity">
            <span>Severity (1–10)</span>
            <span className={`badge ${sevMeta.className}`}>
              {severity} / 10 &middot; {sevMeta.label}
            </span>
          </label>
          <input
            id="symptom-severity"
            className="severity-slider"
            type="range"
            min={1}
            max={10}
            step={1}
            value={severity}
            onChange={(e) => setSeverity(Number(e.target.value))}
          />
          <div className="severity-scale-pills" role="group" aria-label="Quick severity selector">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
              <button
                key={num}
                type="button"
                className={`scale-pill ${severity === num ? 'active' : ''}`}
                onClick={() => setSeverity(num)}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="symptom-timestamp">
            <span>Timestamp</span>
          </label>
          <input
            id="symptom-timestamp"
            className="input"
            type="datetime-local"
            value={recordedAt}
            onChange={(e) => setRecordedAt(e.target.value)}
            required
          />
        </div>

        {formError && (
          <div className="banner error" role="alert" style={{ marginBottom: '0.75rem', padding: '0.55rem 0.75rem' }}>
            <span>{formError}</span>
          </div>
        )}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <PlusCircle size={16} />
            {submitting ? 'Saving...' : 'Save Symptom'}
          </button>
        </div>
      </form>
    </section>
  );
}
