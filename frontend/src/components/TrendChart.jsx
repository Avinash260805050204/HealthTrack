import React from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { formatShortDate } from '../utils/severity';

function TrendTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="chart-tooltip">
      <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{point.date}</div>
      {point.entry_count === 0 ? (
        <div style={{ color: '#cbd5e1' }}>No symptoms logged</div>
      ) : (
        <>
          <div>Avg Severity: <strong>{point.avg_severity} / 10</strong></div>
          <div>Peak Severity: <strong>{point.max_severity} / 10</strong></div>
          <div>Entries: <strong>{point.entry_count}</strong></div>
        </>
      )}
    </div>
  );
}

export function TrendChart({ trends, windowDays, onWindowChange, loading }) {
  const dailyData = trends?.daily || [];
  const hasAnyEntries = dailyData.some((d) => d.entry_count > 0);

  return (
    <section className="card" aria-labelledby="trend-chart-heading">
      <div className="card-header">
        <div className="card-title-group">
          <TrendingUp size={18} color="#0284c7" />
          <div>
            <h2 id="trend-chart-heading" className="card-title">
              {windowDays}-Day Symptom Severity Trend
            </h2>
            <p className="card-subtitle">
              Daily average &amp; peak severity (1–10 scale) with high-severity threshold at 7
            </p>
          </div>
        </div>

        <div className="window-tabs" role="tablist" aria-label="Chart time window">
          {[7, 14, 30].map((days) => (
            <button
              key={days}
              type="button"
              role="tab"
              aria-selected={windowDays === days}
              className={`window-tab ${windowDays === days ? 'active' : ''}`}
              onClick={() => onWindowChange(days)}
            >
              {days}D
            </button>
          ))}
        </div>
      </div>

      <div className="card-body">
        {loading ? (
          <div className="empty-state">Loading severity trends...</div>
        ) : !hasAnyEntries ? (
          <div className="empty-state">
            No symptom entries recorded in the last {windowDays} days. Log a symptom to visualize trends.
          </div>
        ) : (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={dailyData} margin={{ top: 10, right: 16, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="severityFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatShortDate}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  minTickGap={22}
                />
                <YAxis
                  domain={[0, 10]}
                  ticks={[1, 3, 5, 7, 9, 10]}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <Tooltip content={<TrendTooltip />} />
                <ReferenceLine
                  y={7}
                  stroke="#ea580c"
                  strokeDasharray="4 4"
                  label={{ value: 'High (7)', position: 'insideTopRight', fill: '#ea580c', fontSize: 11 }}
                />
                <Area
                  type="monotone"
                  dataKey="avg_severity"
                  name="Avg Severity"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  fill="url(#severityFill)"
                  connectNulls
                  dot={{ r: 3, fill: '#0d9488', strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="max_severity"
                  name="Peak Severity"
                  stroke="#0284c7"
                  strokeWidth={1.75}
                  strokeDasharray="4 3"
                  connectNulls
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
