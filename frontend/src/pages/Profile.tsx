import { useEffect, useState } from 'react'
import { api } from '../utils/api'

type User = { email: string; firstName?: string; lastName?: string; phone?: string; roles?: string[] }

export default function Profile() {
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    (async () => {
      try {
        const me = await api<User>('/me', { auth: true })
        setUser(me)
      } catch (e: any) {
        setError('Failed to load profile')
      }
    })()
  }, [])

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">My Profile</h1>
      {error && <div className="text-sm text-red-600 mb-4">{error}</div>}
      {user ? (
        <div className="bg-white rounded-xl shadow p-6 space-y-3">
          <div><span className="text-gray-600">Name:</span> <span className="font-medium">{[user.firstName, user.lastName].filter(Boolean).join(' ') || '-'}</span></div>
          <div><span className="text-gray-600">Email:</span> <span className="font-medium">{user.email}</span></div>
          <div><span className="text-gray-600">Phone:</span> <span className="font-medium">{user.phone || '-'}</span></div>
          <div><span className="text-gray-600">Roles:</span> <span className="font-medium">{(user.roles || []).join(', ') || 'CUSTOMER'}</span></div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow p-6">Loading...</div>
      )}
    </div>
  )
}


