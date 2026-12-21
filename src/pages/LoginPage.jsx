import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    const user = onLogin(email, password)

    if (!user) {
      setError('Email or password is incorrect.')
      return
    }

    navigate(user.role === 'admin' ? '/admin' : '/listings')
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-2 font-bold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">S</span>
          Stock Bidding Portal
        </div>

        <h1 className="text-2xl font-bold">Sign in</h1>
        <p className="mb-6 text-sm text-slate-500">Use your portal account to view stock and place bids.</p>

        <form onSubmit={handleSubmit}>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2"
          />

          <label className="mb-1 block text-sm font-medium">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2"
          />

          {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

          <button type="submit" className="w-full rounded-md bg-slate-900 py-2 font-semibold text-white">
            Sign In
          </button>
        </form>

        <p className="mt-6 border-t border-slate-200 pt-4 text-sm text-slate-500">
          Account and password changes are managed by Admin.
        </p>

        <p className="mt-3 text-xs text-slate-400">
          Demo: bidder@demo.com / demo1234 or admin@demo.com / admin1234
        </p>
      </div>
    </div>
  )
}
