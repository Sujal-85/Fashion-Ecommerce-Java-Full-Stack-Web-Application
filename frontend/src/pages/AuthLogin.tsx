import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useToast } from '../components/ToastProvider'

export default function AuthLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { show } = useToast()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await axios.post('/api/auth/login', { email, password })
      localStorage.setItem('token', res.data.token)
      window.dispatchEvent(new CustomEvent('cart:updated'))
      window.dispatchEvent(new CustomEvent('wishlist:updated'))
      window.dispatchEvent(new CustomEvent('auth:changed'))
      show({ type: 'success', title: 'Welcome', message: 'Signed in successfully' })
      navigate('/')
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Login failed'
      setError(msg)
      show({ type: 'error', title: 'Login failed', message: msg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">Sign in</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="Email" className="w-full border rounded px-3 py-2" required />
        <input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="Password" className="w-full border rounded px-3 py-2" required />
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <button className="w-full bg-black text-white rounded px-4 py-2 disabled:opacity-50" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <div className="text-sm mt-4">No account? <Link to="/signup" className="underline">Create one</Link></div>
    </div>
  )
}





