'use client'

<<<<<<< HEAD
import { useRouter } from 'next/navigation'
=======
import { redirect } from 'next/navigation'
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'

export default function Home() {
<<<<<<< HEAD
  const router = useRouter()
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated) {
<<<<<<< HEAD
      router.push('/dashboard')
    } else {
      router.push('/login')
    }
  }, [isAuthenticated, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        <p className="mt-4 text-slate-600">Cargando...</p>
      </div>
    </div>
  )
=======
      redirect('/dashboard')
    } else {
      redirect('/login')
    }
  }, [isAuthenticated])

  return null
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
}
