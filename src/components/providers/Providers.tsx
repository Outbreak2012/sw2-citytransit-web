'use client'

import { ThemeProvider } from 'next-themes'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { useState } from 'react'
<<<<<<< HEAD
import Chatbot from '@/components/ui/Chatbot'
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="citytransit-theme">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            className: '',
            style: {},
            success: {
              duration: 3000,
              className: 'bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 text-success-800 dark:text-success-200',
              iconTheme: {
                primary: '#22c55e',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              className: 'bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 text-danger-800 dark:text-danger-200',
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
            loading: {
              className: 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 text-primary-800 dark:text-primary-200',
            },
          }}
        />
<<<<<<< HEAD
        <Chatbot position="bottom-right" />
=======
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
      </ThemeProvider>
    </QueryClientProvider>
  )
}
