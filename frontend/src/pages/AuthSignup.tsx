import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function AuthSignup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const res = await axios.post('/api/auth/register', { email, password, firstName, lastName })
      localStorage.setItem('token', res.data.token)
      window.dispatchEvent(new CustomEvent('cart:updated'))
      window.dispatchEvent(new CustomEvent('wishlist:updated'))
      window.dispatchEvent(new CustomEvent('auth:changed'))
      navigate('/')
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Signup failed')
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">Create account</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <input value={firstName} onChange={e=>setFirstName(e.target.value)} placeholder="First name" className="border rounded px-3 py-2" />
          <input value={lastName} onChange={e=>setLastName(e.target.value)} placeholder="Last name" className="border rounded px-3 py-2" />
        </div>
        <input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="Email" className="w-full border rounded px-3 py-2" required />
        <input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="Password" className="w-full border rounded px-3 py-2" required />
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <button className="w-full bg-black text-white rounded px-4 py-2">Create account</button>
      </form>
      <div className="text-sm mt-4">Have an account? <Link to="/login" className="underline">Sign in</Link></div>
    </div>
  )
}





