import { session, clearSession } from '../stores/session'

const base = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'
).replace(/\/$/, '')
export async function api(path, method = 'GET', body) {
  const token = session.token
  const headers = {}
  if (token) headers.Authorization = 'Bearer ' + token
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch(base + path, {
    method,
    headers,
    body: body && JSON.stringify(body),
  })
  if (!response.ok) {
    if (response.status === 401 && token && token === session.token) {
      clearSession()
      window.dispatchEvent(new Event('session-expired'))
    }
    const error = await response.json().catch(() => ({}))
    const failure = new Error(
      [
        error.message || 'Request failed (' + response.status + ')',
        ...Object.entries(error.fieldErrors || {}).map(
          ([key, value]) => key + ': ' + value,
        ),
      ].join(' · '),
    )
    failure.status = response.status
    throw failure
  }
  return response.status === 204 ? null : response.json()
}
