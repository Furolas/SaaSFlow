import { api } from '../api/http'
import { session, clearSession } from '../stores/session'

export async function signIn(email, password) {
  const data = await api('/auth/login', 'POST', { email, password })
  session.token = data.accessToken
  session.user = data.user
}

export async function signOut() {
  await api('/auth/logout', 'POST')
  clearSession()
}

export async function loadProfile() {
  session.user = await api('/auth/me')
}

export async function renameProfile(fullName) {
  session.user = await api('/auth/me', 'PATCH', { fullName })
}
