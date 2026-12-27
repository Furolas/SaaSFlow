import { api } from '../api/http'

export async function registerCompany({
  companyName,
  fullName,
  email,
  password,
}) {
  try {
    await api('/auth/register', 'POST', {
      companyName,
      fullName,
      email,
      password,
    })
  } catch (error) {
    if (error.status === 409)
      throw new Error('This email is already registered.')
    throw error
  }
}
