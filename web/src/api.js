import { reactive } from 'vue'

export const session = reactive({ token: '', user: null })
export const can = (permission) =>
  session.user?.permissions.includes(permission)
export function clearSession() {
  session.token = ''
  session.user = null
}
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
    throw new Error(
      [
        error.message || 'Request failed (' + response.status + ')',
        ...Object.entries(error.fieldErrors || {}).map(
          ([key, value]) => key + ': ' + value,
        ),
      ].join(' · '),
    )
  }
  return response.status === 204 ? null : response.json()
}
export async function options(resource) {
  const rows = []
  for (let page = 0; ; page++) {
    const result = await api('/' + resource + '?size=100&page=' + page)
    rows.push(...result.items)
    if (page + 1 >= result.totalPages) return rows
  }
}
