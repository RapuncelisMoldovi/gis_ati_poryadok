import axios from 'axios'
import { getStoredAccessToken } from './auth'
import { getApiBaseUrl } from './baseUrl'

/**
 * Axios для запросов к API с заголовком Bearer (SimpleJWT).
 * Для входа используйте `loginWithCredentials` из `./auth` (без токена).
 */
const base = getApiBaseUrl()
export const api = axios.create({
  ...(base ? { baseURL: base } : {}),
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = getStoredAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
