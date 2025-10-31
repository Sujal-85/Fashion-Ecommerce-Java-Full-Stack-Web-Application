import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { http } from '../utils/http'

export default function AdminProtectedRoute() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const location = useLocation()
  const [allowed, setAllowed] = useState<boolean | null>(null)

  useEffect(() => {
    (async () => {
      if (!token) { setAllowed(false); return }
      try {
        const res = await http.get('/me')
        const me: any = res?.data
        setAllowed(Array.isArray(me?.roles) && me.roles.includes('ADMIN'))
      } catch {
        setAllowed(false)
      }
    })()
  }, [token])

  if (allowed === null) return null
  if (!allowed) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}


