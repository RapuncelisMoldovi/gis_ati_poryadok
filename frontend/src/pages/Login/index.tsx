import { useState, useEffect, type FormEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Container,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import { Visibility, VisibilityOff } from '@mui/icons-material'
import FlightTakeoffRoundedIcon from '@mui/icons-material/FlightTakeoffRounded'
import {
  loginWithCredentials,
  persistTokens,
  LOGIN_ACCENT,
  getJwtErrorMessage,
  getStoredAccessToken,
  LoginBadResponseError,
} from '../../api/auth'
import { isAxiosError } from 'axios'

const TEXT_PRIMARY = '#374151'
const TEXT_SECONDARY = '#6B7280'
const BG_PAGE = '#F3F4F6'
const INPUT_RADIUS = 10

export function Login() {
  const navigate = useNavigate()

  useEffect(() => {
    if (getStoredAccessToken()) {
      navigate('/dashboard', { replace: true })
    }
  }, [navigate])

  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [authError, setAuthError] = useState('')
  const [loading, setLoading] = useState(false)

  const validateFields = (): boolean => {
    let ok = true
    if (!login.trim()) {
      setLoginError('Укажите логин')
      ok = false
    } else {
      setLoginError('')
    }
    if (!password) {
      setPasswordError('Введите пароль')
      ok = false
    } else {
      setPasswordError('')
    }
    return ok
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setAuthError('')
    if (!validateFields()) return

    setLoading(true)
    try {
      const tokens = await loginWithCredentials(login.trim(), password)
      persistTokens(tokens, remember)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      if (err instanceof LoginBadResponseError) {
        setAuthError(err.message)
      } else if (isAxiosError(err)) {
        const status = err.response?.status
        const detail = getJwtErrorMessage(err.response?.data)
        if (status === 401 || status === 400) {
          setAuthError(detail ?? 'Неверный логин или пароль')
        } else if (err.code === 'ERR_NETWORK') {
          setAuthError('Нет соединения с сервером. Проверьте сеть и попробуйте снова')
        } else {
          setAuthError(detail ?? 'Не удалось выполнить вход. Попробуйте позже')
        }
      } else {
        setAuthError('Произошла ошибка. Попробуйте позже')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: BG_PAGE,
        py: { xs: 3, sm: 4 },
        px: { xs: 2, sm: 3 },
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      }}
    >
      <Container maxWidth="sm" sx={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'center' }}>
        <Box sx={{ textAlign: 'center', mb: { xs: 3, sm: 4 } }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 56,
              height: 56,
              borderRadius: 2,
              bgcolor: 'rgba(0, 174, 239, 0.12)',
              color: LOGIN_ACCENT,
              mb: 1.5,
            }}
          >
            <FlightTakeoffRoundedIcon sx={{ fontSize: 32 }} aria-hidden />
          </Box>
          <Typography
            component="h1"
            sx={{
              fontWeight: 600,
              fontSize: { xs: '1.35rem', sm: '1.5rem' },
              color: TEXT_PRIMARY,
              letterSpacing: '-0.02em',
            }}
          >
            ГИС АТИ-Порядок
          </Typography>
          <Typography variant="body2" sx={{ color: TEXT_SECONDARY, mt: 0.5 }}>
            Вход в систему
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 4 },
            borderRadius: 3,
            bgcolor: 'rgba(255, 255, 255, 0.92)',
            boxShadow: '0 4px 24px rgba(15, 23, 42, 0.08), 0 0 1px rgba(15, 23, 42, 0.06)',
            border: '1px solid rgba(0, 0, 0, 0.04)',
            transition: 'box-shadow 0.2s ease',
            '&:hover': {
              boxShadow: '0 8px 32px rgba(15, 23, 42, 0.1), 0 0 1px rgba(15, 23, 42, 0.06)',
            },
          }}
        >
          <Box component="form" onSubmit={handleSubmit} noValidate>
            {authError ? (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setAuthError('')}>
                {authError}
              </Alert>
            ) : null}

            <TextField
              fullWidth
              required
              id="login-username"
              name="username"
              type="text"
              label="Логин"
              autoComplete="username"
              value={login}
              onChange={(e) => {
                setLogin(e.target.value)
                if (loginError) setLoginError('')
              }}
              error={Boolean(loginError)}
              helperText={loginError}
              margin="normal"
              InputProps={{
                sx: {
                  borderRadius: `${INPUT_RADIUS}px`,
                  transition: 'box-shadow 0.2s ease',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(0, 174, 239, 0.45)',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: LOGIN_ACCENT,
                  },
                },
              }}
              inputProps={{ 'aria-label': 'Логин' }}
            />

            <TextField
              fullWidth
              required
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              label="Пароль"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (passwordError) setPasswordError('')
              }}
              error={Boolean(passwordError)}
              helperText={passwordError}
              margin="normal"
              InputProps={{
                sx: {
                  borderRadius: `${INPUT_RADIUS}px`,
                  transition: 'box-shadow 0.2s ease',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'rgba(0, 174, 239, 0.45)',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: LOGIN_ACCENT,
                  },
                },
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                      onClick={() => setShowPassword((v) => !v)}
                      edge="end"
                      size="small"
                      sx={{ color: TEXT_SECONDARY }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  sx={{
                    color: TEXT_SECONDARY,
                    '&.Mui-checked': { color: LOGIN_ACCENT },
                  }}
                />
              }
              label={
                <Typography variant="body2" sx={{ color: TEXT_PRIMARY }}>
                  Запомнить меня
                </Typography>
              }
              sx={{ mt: 1, ml: -0.5 }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                mt: 2,
                py: 1.25,
                borderRadius: `${INPUT_RADIUS}px`,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                color: '#fff',
                bgcolor: LOGIN_ACCENT,
                boxShadow: 'none',
                '&:hover': {
                  color: '#fff',
                  bgcolor: '#0095CC',
                  boxShadow: '0 4px 14px rgba(0, 174, 239, 0.35)',
                },
                '&:disabled': { bgcolor: 'rgba(0, 174, 239, 0.5)', color: '#fff' },
                transition: 'background-color 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              {loading ? 'Вход…' : 'Войти'}
            </Button>

            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Link
                component={RouterLink}
                to="/forgot-password"
                underline="hover"
                sx={{
                  color: TEXT_SECONDARY,
                  fontSize: '0.875rem',
                  '&:hover': { color: LOGIN_ACCENT },
                }}
              >
                Забыли пароль?
              </Link>
            </Box>
          </Box>
        </Paper>
      </Container>

      <Typography
        component="footer"
        variant="body2"
        sx={{
          mt: 'auto',
          pt: 4,
          pb: 2,
          color: TEXT_SECONDARY,
          textAlign: 'center',
          fontSize: '0.8125rem',
        }}
      >
        © 2026 ГИС АТИ-Порядок. Все права защищены
      </Typography>
    </Box>
  )
}
