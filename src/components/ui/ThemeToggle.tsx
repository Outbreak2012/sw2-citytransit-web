'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useState, useEffect } from 'react'

interface ThemeToggleProps {
  variant?: 'default' | 'compact'
}

export default function ThemeToggle({ variant = 'default' }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  if (variant === 'compact') {
    return (
      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="relative p-2.5 text-neutral-600 dark:text-neutral-300 hover:text-primary-500 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-slate-700 rounded-xl focus:outline-none transition-all duration-200"
        aria-label="Toggle theme"
      >
        <div className="relative w-5 h-5">
          <Sun className={`h-5 w-5 absolute transition-all duration-300 ${
            theme === 'dark' 
              ? 'rotate-90 scale-0 opacity-0' 
              : 'rotate-0 scale-100 opacity-100'
          }`} />
          <Moon className={`h-5 w-5 absolute transition-all duration-300 ${
            theme === 'dark' 
              ? 'rotate-0 scale-100 opacity-100' 
              : '-rotate-90 scale-0 opacity-0'
          }`} />
        </div>
      </button>
    )
  }

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="relative inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-primary-100 to-secondary-100 dark:from-slate-700 dark:to-slate-600 hover:from-primary-200 hover:to-secondary-200 dark:hover:from-slate-600 dark:hover:to-slate-500 text-neutral-700 dark:text-neutral-200 font-medium transition-all duration-300 shadow-sm hover:shadow-md group"
      aria-label="Toggle theme"
    >
      <div className="relative w-5 h-5">
        <Sun className={`h-5 w-5 absolute transition-all duration-300 ${
          theme === 'dark' 
            ? 'rotate-90 scale-0 opacity-0' 
            : 'rotate-0 scale-100 opacity-100'
        }`} />
        <Moon className={`h-5 w-5 absolute transition-all duration-300 ${
          theme === 'dark' 
            ? 'rotate-0 scale-100 opacity-100' 
            : '-rotate-90 scale-0 opacity-0'
        }`} />
      </div>
      <span className="text-sm hidden sm:inline-block">
        {theme === 'dark' ? 'Oscuro' : 'Claro'}
      </span>
    </button>
  )
}
