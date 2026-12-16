import React from 'react';
import { AlertTriangle, BarChart3, ClipboardList, TrendingUp } from 'lucide-react';

export function KpiCards({ summary, windowDays }) {
  const avgText = summary?.avg_severity != null ? `${summary.avg_severity} / 10` : '—';
  const peakText = summary?.peak_severity != null ? `${summary.peak_severity} / 10` : '—';

  return (
    <section className="kpi-grid" aria-label="Symptom summary metrics">
      <article className="kpi-card">
        <div>
          <div className="kpi-label">{windowDays}-Day Entries</div>
          <div className="kpi-value">{summary?.total_entries ?? 0}</div>
          <div className="kpi-meta">Logged in selected window</div>
        </div>
        <div className="kpi-icon teal">
          <ClipboardList size={20} />
        </div>
      </article>

      <article className="kpi-card">
        <div>
          <div className="kpi-label">Average Severity</div>
          <div className="kpi-value">{avgText}</div>
          <div className="kpi-meta">Rolling {windowDays}-day mean</div>
        </div>
        <div className="kpi-icon blue">
          <BarChart3 size={20} />
        </div>
      </article>

      <article className="kpi-card">
        <div>
          <div className="kpi-label">Peak Severity</div>
          <div className="kpi-value">{peakText}</div>
          <div className="kpi-meta">
            Lowest: {summary?.lowest_severity != null ? `${summary.lowest_severity}/10` : '—'}
          </div>
        </div>
        <div className="kpi-icon amber">
          <TrendingUp size={20} />
        </div>
      </article>

      <article className="kpi-card">
        <div>
          <div className="kpi-label">High-Severity (&ge; 7)</div>
          <div className="kpi-value">{summary?.high_severity_count ?? 0}</div>
          <div className="kpi-meta">Entries rated 7–10</div>
        </div>
        <div className="kpi-icon red">
          <AlertTriangle size={20} />
        </div>
      </article>
    </section>
  );
}
