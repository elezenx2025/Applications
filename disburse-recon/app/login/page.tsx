'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { BuildingLibraryIcon } from '@heroicons/react/24/outline'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('admin@insurance.com')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    const valid =
      email.trim().toLowerCase() === 'admin@insurance.com' && password === 'admin123'

    window.setTimeout(() => {
      if (!valid) {
        setError('Invalid credentials. Use admin@insurance.com / admin123')
        setLoading(false)
        return
      }
      localStorage.setItem('recon-auth', 'true')
      localStorage.setItem('recon-user', JSON.stringify({ email, name: 'Recon Admin' }))
      router.push('/recon')
    }, 400)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-800 to-primary-950 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-center gap-3">
          <div className="rounded-xl bg-primary-600 p-2 text-white">
            <BuildingLibraryIcon className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-secondary-900">Deburse Recon</h1>
            <p className="text-xs text-secondary-500">Payout vs bank statement matching</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-secondary-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-secondary-300 px-3 py-2.5 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-secondary-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-secondary-300 px-3 py-2.5 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-secondary-500">
          Demo: admin@insurance.com / admin123
        </p>
      </div>
    </div>
  )
}
