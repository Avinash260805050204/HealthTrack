const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch (networkErr) {
    const error = new Error(
      'Network error: Unable to reach the HealthTrack server. Please check your connection and try again.'
    );
    error.isNetworkError = true;
    error.cause = networkErr;
    throw error;
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: `Server returned an unexpected response (HTTP ${response.status}).` };
    }
  }

  if (!response.ok) {
    const error = new Error(
      payload?.message || `Server error (${response.status}): Unable to complete request.`
    );
    error.status = response.status;
    error.code = payload?.error;
    error.details = payload?.details;
    throw error;
  }

  return payload;
}

/**
 * Core Symptom Tracking API (PostgreSQL + Express).
 */
export const symptomApi = {
  getHealth() {
    return request('/health');
  },

  listPatients() {
    return request('/patients');
  },

  list(params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return request(`/symptoms${qs ? `?${qs}` : ''}`);
  },

  listByPatient(patientId, params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return request(`/patients/${encodeURIComponent(patientId)}/symptoms${qs ? `?${qs}` : ''}`);
  },

  create(data) {
    return request('/symptoms', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  remove(id) {
    return request(`/symptoms/${id}`, {
      method: 'DELETE',
    });
  },

  getTrends(days = 30, patientId = '') {
    const qs = new URLSearchParams({ days: String(days) });
    if (patientId) qs.set('patientId', patientId);
    return request(`/symptoms/trends?${qs.toString()}`);
  },
};
