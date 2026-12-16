import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ClipboardList,
  Search,
  Trash2,
} from 'lucide-react';
import { formatTimestamp, getSeverityMeta } from '../utils/severity';

export function SymptomHistoryTable({
  patientId,
  symptoms,
  total,
  loading,
  sortBy,
  sortOrder,
  onSortChange,
  search,
  onSearchChange,
  severityFilter,
  onSeverityFilterChange,
  onDelete,
}) {
  const renderSortIcon = (column) => {
    if (sortBy !== column) return <ArrowUpDown size={13} />;
    return sortOrder === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />;
  };

  return (
    <section className="card" aria-labelledby="symptom-history-heading">
      <div className="card-header">
        <div className="card-title-group">
          <ClipboardList size={18} color="#0d9488" />
          <div>
            <h2 id="symptom-history-heading" className="card-title">
              Symptom History &mdash; {patientId} ({total})
            </h2>
            <p className="card-subtitle">
              Sorted chronologically by timestamp (latest entries at the bottom); click headers to reorder
            </p>
          </div>
        </div>
      </div>

      <div className="card-body">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={15} className="search-icon" />
            <input
              type="search"
              className="input"
              placeholder="Search symptom descriptions..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search symptom descriptions"
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: '165px' }}
            value={severityFilter}
            onChange={(e) => onSeverityFilterChange(e.target.value)}
            aria-label="Filter by severity level"
          >
            <option value="">All Severities</option>
            <option value="mild">Mild (1–3)</option>
            <option value="moderate">Moderate (4–6)</option>
            <option value="high">High &amp; Severe (7–10)</option>
          </select>
        </div>

        {loading ? (
          <div className="empty-state">Loading symptom history...</div>
        ) : symptoms.length === 0 ? (
          <div className="empty-state">
            No symptom entries match your current filters for {patientId}.
          </div>
        ) : (
          <div className="table-scroll">
            <table className="symptom-table">
              <thead>
                <tr>
                  <th>
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => onSortChange('recorded_at')}
                    >
                      Timestamp {renderSortIcon('recorded_at')}
                    </button>
                  </th>
                  <th>Symptom Description</th>
                  <th>
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => onSortChange('severity')}
                    >
                      Severity {renderSortIcon('severity')}
                    </button>
                  </th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {symptoms.map((item) => {
                  const sevMeta = getSeverityMeta(item.severity);
                  return (
                    <tr key={item.id}>
                      <td className="timestamp-cell">{formatTimestamp(item.recorded_at)}</td>
                      <td>
                        <div className="desc-text">{item.description}</div>
                      </td>
                      <td>
                        <span className={`badge ${sevMeta.className}`}>
                          {item.severity} / 10 &middot; {sevMeta.label}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="btn btn-danger-ghost"
                          onClick={() => onDelete(item.id)}
                          title="Delete symptom entry"
                          aria-label={`Delete symptom entry ${item.id}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
