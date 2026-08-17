'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const result = await response.json()

      if (result.success) {
        localStorage.setItem('authenticated', 'true')
        localStorage.setItem('user', JSON.stringify(result.data.user))
        toast.success('Login successful!')
        router.push('/dashboard')
      } else {
        toast.error(result.message || 'Login failed.')
      }
    } catch (error) {
      console.error('Login error:', error)
      toast.error('An error occurred during login.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-700 to-primary-900 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-2xl">
        <h2 className="mb-6 text-center text-3xl font-bold text-secondary-900">
          Welcome to Repository CRM
        </h2>
        <p className="mb-8 text-center text-secondary-600">
          Please sign in to access your dashboard.
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-secondary-700">
              Email address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-secondary-300 px-4 py-2.5 text-secondary-900 focus:border-primary-500 focus:ring-primary-500"
              placeholder="admin@crm.com"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-secondary-700"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-secondary-300 px-4 py-2.5 text-secondary-900 focus:border-primary-500 focus:ring-primary-500"
              placeholder="admin123"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary-600 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-4 focus:ring-primary-300 disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-secondary-600">
          <p>
            Demo Credentials:
            <br />
            Admin: admin@crm.com / admin123
            <br />
            Manager: manager@crm.com / manager123
            <br />
            Agent: agent@crm.com / agent123
          </p>
        </div>
      </div>
    </div>
  )
}
