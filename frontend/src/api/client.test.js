import { afterEach, describe, expect, it, vi } from 'vitest';
import { symptomApi } from './client';

describe('symptomApi error handling', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('surfaces a user-friendly error when fetch fails due to network issues', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(
      symptomApi.create({ patient_id: 'patient-001', description: 'Headache', severity: 5 })
    ).rejects.toThrow(/Network error: Unable to reach the HealthTrack server/i);
  });

  it('handles non-JSON 502 server/proxy error responses cleanly', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('<html>Bad Gateway</html>', {
          status: 502,
          headers: { 'Content-Type': 'text/html' },
        })
      )
    );

    await expect(
      symptomApi.create({ patient_id: 'patient-001', description: 'Headache', severity: 5 })
    ).rejects.toThrow(/unexpected response \(HTTP 502\)/i);
  });
});
