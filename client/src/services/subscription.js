import { api } from '../api/http'

export const loadSubscription = () => api('/subscription')
export const listPlans = () => api('/plans')
export const changePlan = (planCode) =>
  api('/subscription', 'PUT', { planCode })
