import { reactive } from 'vue'

export const session = reactive({ token: '', user: null })
export const can = (permission) =>
  session.user?.permissions.includes(permission)
export function clearSession() {
  session.token = ''
  session.user = null
}
