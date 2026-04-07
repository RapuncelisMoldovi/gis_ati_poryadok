import axios from 'axios'
import { apiUrl } from './baseUrl'

/** Цвет акцента кнопки входа (согласован с UI страницы логина). */
export const LOGIN_ACCENT = '#00AEEF'

export type TokenPair = {
  access: string
  refresh: string
}

/** Ответ не похож на пару JWT от SimpleJWT (часто из‑за HTML/прокси вместо JSON). */
export class LoginBadResponseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'LoginBadResponseError'
  }
}

function parseTokenPair(data: unknown): TokenPair | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null
  const o = data as Record<string, unknown>
  const access = o.access
  const refresh = o.refresh
  if (typeof access !== 'string' || !access || typeof refresh !== 'string' || !refresh) {
    return null
  }
  return { access, refresh }
}

const ACCESS_KEY = 'gis_ati_access'
const REFRESH_KEY = 'gis_ati_refresh'

/** Текущий access-токен (localStorage или sessionStorage после входа). */
export function getStoredAccessToken(): string | null {
  return localStorage.getItem(ACCESS_KEY) ?? sessionStorage.getItem(ACCESS_KEY)
}

export function getStoredRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY) ?? sessionStorage.getItem(REFRESH_KEY)
}

/**
 * SimpleJWT: POST /api/token/ — выдача пары access + refresh.
 * Accept: application/json — иначе DRF может отдать HTML (Browsable API) и парсер сломается.
 */
export async function loginWithCredentials(
  login: string,
  password: string,
): Promise<TokenPair> {
  const { data } = await axios.post<unknown>(
    apiUrl('/api/token/'),
    { username: login.trim(), password },
    {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    },
  )
  const pair = parseTokenPair(data)
  if (!pair) {
    const hint =
      typeof data === 'string'
        ? 'Сервер вернул не JSON (часто страница HTML). '
        : 'В ответе нет полей access и refresh. '
    throw new LoginBadResponseError(
      `${hint}Убедитесь, что Django запущен (runserver или Docker :8000). В dev запросы идут на ${apiUrl('/api/token/')}. При необходимости задайте VITE_API_BASE_URL в frontend/.env.local.`,
    )
  }
  return pair
}

/**
 * Обновление access по refresh (POST /api/token/refresh/).
 */
export async function refreshAccessToken(refresh: string): Promise<{ access: string }> {
  const { data } = await axios.post<{ access: string }>(
    apiUrl('/api/token/refresh/'),
    { refresh },
    {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    },
  )
  return data
}

export function persistTokens(tokens: TokenPair, remember: boolean): void {
  const storage = remember ? localStorage : sessionStorage
  const other = remember ? sessionStorage : localStorage
  other.removeItem(ACCESS_KEY)
  other.removeItem(REFRESH_KEY)
  storage.setItem(ACCESS_KEY, tokens.access)
  storage.setItem(REFRESH_KEY, tokens.refresh)
}

export function clearStoredTokens(): void {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
  sessionStorage.removeItem(ACCESS_KEY)
  sessionStorage.removeItem(REFRESH_KEY)
}

/** Текст ошибки из ответа SimpleJWT / DRF ({ detail: string }). */
export function getJwtErrorMessage(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null
  const detail = (data as { detail?: unknown }).detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail.every((x) => typeof x === 'string')) {
    return detail.join(' ')
  }
  return null
}
