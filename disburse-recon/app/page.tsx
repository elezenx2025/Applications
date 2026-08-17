'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    const authenticated = localStorage.getItem('recon-auth') === 'true'
    router.replace(authenticated ? '/recon' : '/login')
  }, [router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-primary-600" />
    </div>
  )
}
