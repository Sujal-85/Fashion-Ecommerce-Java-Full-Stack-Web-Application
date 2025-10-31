import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function AuthModal() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onAuthRequired() { setOpen(true) }
    window.addEventListener('auth:required' as any, onAuthRequired)
    return () => { window.removeEventListener('auth:required' as any, onAuthRequired) }
  }, [])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <div className="text-xl font-semibold">Sign in required</div>
        <div className="text-gray-600 mt-2">Please sign in to continue with this action.</div>
        <div className="mt-6 flex gap-3">
          <Link to="/login" className="px-4 py-2 bg-black text-white rounded" onClick={() => setOpen(false)}>Sign in</Link>
          <Link to="/signup" className="px-4 py-2 border rounded" onClick={() => setOpen(false)}>Create account</Link>
          <button className="ml-auto text-gray-600" onClick={() => setOpen(false)}>Close</button>
        </div>
      </div>
    </div>
  )
}


