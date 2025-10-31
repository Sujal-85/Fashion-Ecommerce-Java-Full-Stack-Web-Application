import axios from 'axios'

export const http = axios.create({
  baseURL: '/api',
  withCredentials: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
})

http.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (token) {
    config.headers = config.headers || {}
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error?.response?.status === 401) {
      // Notify app to prompt auth
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:required'))
      }
    }
    if (error?.response?.status === 403) {
      if (typeof window !== 'undefined') {
        try {
          const evt = new CustomEvent('toast:show', { detail: { type: 'error', title: 'Forbidden', message: 'You are not allowed to perform this action.' } } as any)
          window.dispatchEvent(evt)
        } catch {}
      }
    }
    return Promise.reject(error)
  }
)


