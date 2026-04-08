const BASE = '/api';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json() as { data?: T; error?: string };
  if (!res.ok) throw new Error(body.error ?? `Request failed: ${res.status}`);
  return body.data as T;
}

export const api = {
  getState: () =>
    request<{ sessions: unknown[]; payRatePerHour: number; directAmounts: unknown[]; computed: unknown }>(`${BASE}/state`),

  addSession: (startTime: string, endTime: string) =>
    request(`${BASE}/sessions`, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify({ startTime, endTime }),
    }),

  deleteSession: (id: string) =>
    request(`${BASE}/sessions/${id}`, { method: 'DELETE' }),

  updatePayRate: (payRatePerHour: number) =>
    request(`${BASE}/pay-rate`, {
      method: 'PUT',
      headers: JSON_HEADERS,
      body: JSON.stringify({ payRatePerHour }),
    }),

  addDirectAmount: (label: string, amount: number) =>
    request(`${BASE}/direct-amounts`, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify({ label, amount }),
    }),

  deleteDirectAmount: (id: string) =>
    request(`${BASE}/direct-amounts/${id}`, { method: 'DELETE' }),
};
