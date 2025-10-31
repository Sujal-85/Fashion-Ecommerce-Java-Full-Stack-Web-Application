import { useState } from 'react'
import axios from 'axios'
import { useNavigate, useLocation } from 'react-router-dom'
import { useToast } from '../../components/ToastProvider'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation() as any
  const { show } = useToast()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      setLoading(true)
      const res = await axios.post('/api/auth/login', { email, password })
      localStorage.setItem('token', res.data.token)
      const from: string | undefined = location?.state?.from
      const to = from && typeof from === 'string' && from.startsWith('/admin') ? from : '/admin'
      show({ type: 'success', title: 'Welcome', message: 'Signed in as admin' })
      navigate(to, { replace: true })
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Login failed'
      setError(msg)
      show({ type: 'error', title: 'Login failed', message: msg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:block bg-gradient-to-br from-indigo-600 to-purple-600 p-10 text-white">
        <div className="max-w-lg mx-auto h-full flex flex-col justify-center">
          <div className="text-3xl font-extrabold">FashionShop Admin</div>
          <div className="mt-3 text-white/90">Manage products, orders, customers and payments in real time.</div>
        </div>
      </div>
      <div className="flex items-center justify-center p-10 bg-gray-50">
        <form onSubmit={onSubmit} className="w-full max-w-sm bg-white rounded-xl shadow p-6 space-y-4">
          <div className="text-xl font-semibold">Admin Sign in</div>
          <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Admin email" className="w-full border rounded px-3 py-2" required />
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" className="w-full border rounded px-3 py-2" required />
          {error && <div className="text-sm text-red-600">{error}</div>}
          <button className="w-full bg-black text-white rounded px-4 py-2 disabled:opacity-50" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
      </div>
    </div>
  )
}


