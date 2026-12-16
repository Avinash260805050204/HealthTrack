import { describe, expect, it } from 'vitest';
import { formatShortDate, getSeverityMeta, toLocalDateTimeInput } from './severity';

describe('severity utilities', () => {
  it('maps severity scores 1-10 to clinical tiers', () => {
    expect(getSeverityMeta(1).label).toBe('Mild');
    expect(getSeverityMeta(3).className).toBe('badge-mild');
    expect(getSeverityMeta(5).label).toBe('Moderate');
    expect(getSeverityMeta(7).label).toBe('High');
    expect(getSeverityMeta(9).label).toBe('Severe');
    expect(getSeverityMeta(10).className).toBe('badge-severe');
  });

  it('formats YYYY-MM-DD dates for trend chart axis labels', () => {
    const label = formatShortDate('2026-12-16');
    expect(label).toContain('16');
  });

  it('produces valid datetime-local input strings', () => {
    const formatted = toLocalDateTimeInput(new Date(2026, 11, 16, 9, 5));
    expect(formatted).toBe('2026-12-16T09:05');
  });
});
