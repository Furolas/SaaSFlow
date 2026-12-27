import { api } from '../api/http'

export function listRecords(resource, query) {
  return api('/' + resource + '?' + query)
}

export function saveRecord(resource, action, id, body) {
  const path = '/' + resource + (id ? '/' + id : '')
  if (action === 'status')
    return api(path + '/status', 'PATCH', { status: body.status })
  const method = { create: 'POST', edit: 'PUT', delete: 'DELETE' }[action]
  return api(path, method, action === 'delete' ? undefined : body)
}

export async function options(resource) {
  const rows = []
  for (let page = 0; ; page++) {
    const result = await api('/' + resource + '?size=100&page=' + page)
    rows.push(...result.items)
    if (page + 1 >= result.totalPages) return rows
  }
}
