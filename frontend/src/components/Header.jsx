import React from 'react';
import { Activity, Database, User } from 'lucide-react';

export function Header({ apiOnline, patientId, patients = [], onPatientChange }) {
  const uniquePatients = Array.from(new Set(['patient-001', ...patients, patientId].filter(Boolean))).sort();

  return (
    <header className="top-header">
      <div className="header-inner">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <Activity size={22} />
          </div>
          <div>
            <h1 className="brand-title">HealthTrack</h1>
            <p className="brand-subtitle">Patient Symptom Monitoring &amp; Clinical Trend Dashboard</p>
          </div>
        </div>

        <div className="status-bar" aria-label="Patient selector and service status indicator">
          <label className="status-pill" style={{ gap: '0.45rem' }}>
            <User size={14} />
            <span>Patient:</span>
            <select
              className="select"
              value={patientId}
              onChange={(e) => onPatientChange(e.target.value)}
              aria-label="Active Patient ID"
              style={{
                width: 'auto',
                padding: '0.15rem 0.45rem',
                fontSize: '0.78rem',
                fontWeight: 600,
                border: '1px solid #cbd5e1',
                background: '#fff',
              }}
            >
              {uniquePatients.map((pid) => (
                <option key={pid} value={pid}>
                  {pid}
                </option>
              ))}
            </select>
          </label>

          <span className={`status-pill ${apiOnline ? 'online' : 'offline'}`}>
            <Database size={14} />
            API &amp; Database: {apiOnline ? 'Connected' : 'Unavailable'}
          </span>
        </div>
      </div>
    </header>
  );
}
