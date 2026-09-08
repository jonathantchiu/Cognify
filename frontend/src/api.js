// Thin client for the Cognify backend. Every function resolves with parsed JSON
// (or undefined for 204s) and throws an Error with a readable message otherwise.

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function parseError(res) {
  const text = await res.text()
  try {
    const d = JSON.parse(text).detail
    if (typeof d === 'string') return d
    if (Array.isArray(d) && d[0]?.msg) return d.map((e) => e.msg).join('; ')
  } catch {
    /* fall through */
  }
  return text || `Request failed (${res.status})`
}

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new ApiError(await parseError(res), res.status)
  if (res.status === 204) return undefined
  return res.json()
}

export const notes = {
  list: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null),
    ).toString()
    return request(`/api/notes${qs ? `?${qs}` : ''}`)
  },
  get: (id) => request(`/api/notes/${id}`),
  create: (data) => request('/api/notes', { method: 'POST', body: data }),
  update: (id, data) => request(`/api/notes/${id}`, { method: 'PUT', body: data }),
  remove: (id) => request(`/api/notes/${id}`, { method: 'DELETE' }),
}

export const groups = {
  list: () => request('/api/groups'),
  get: (id) => request(`/api/groups/${id}`),
  create: (data) => request('/api/groups', { method: 'POST', body: data }),
  update: (id, data) => request(`/api/groups/${id}`, { method: 'PATCH', body: data }),
  remove: (id) => request(`/api/groups/${id}`, { method: 'DELETE' }),
}

// Study material lives under either /api/notes/:id or /api/groups/:id.
export function studyFor(owner, id) {
  const base = `/api/${owner === 'group' ? 'groups' : 'notes'}/${id}`
  return {
    generate: (kind) => request(`${base}/${kind}`, { method: 'POST' }),
    latest: (kind) => request(`${base}/${kind}/latest`),
    history: (kind) => request(`${base}/${kind}/history`),
  }
}
