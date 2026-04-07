/**
 * Базовый URL бэкенда для axios.
 *
 * - В production (сборка) по умолчанию пусто — запросы относительные `/api/...` (тот же хост/nginx).
 * - В dev по умолчанию `http://localhost:8000` — обход прокси Vite, если он отдаёт HTML вместо JSON.
 * - Переопределение: `VITE_API_BASE_URL` в `.env` / `.env.local` (без слэша в конце).
 */
export function getApiBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL
  if (typeof fromEnv === 'string' && fromEnv.trim() !== '') {
    return fromEnv.trim().replace(/\/$/, '')
  }
  if (import.meta.env.DEV) {
    return 'http://localhost:8000'
  }
  return ''
}

/** Полный URL пути API, например `/api/token/`. */
export function apiUrl(path: string): string {
  const base = getApiBaseUrl()
  const p = path.startsWith('/') ? path : `/${path}`
  return base ? `${base}${p}` : p
}
