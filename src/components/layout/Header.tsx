'use client'

import { Menu, Bell, Search } from 'lucide-react'
import ThemeToggle from '@/components/ui/ThemeToggle'

interface HeaderProps {
  onMenuClick: () => void
}

export default function Header({ onMenuClick }: HeaderProps) {

  return (
    <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg shadow-soft border-b border-neutral-200 dark:border-slate-700 z-10 sticky top-0">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Left side */}
        <div className="flex items-center gap-4">
          <button
            className="text-neutral-600 dark:text-neutral-300 hover:text-primary-500 dark:hover:text-primary-400 focus:outline-none lg:hidden transition-colors"
            onClick={onMenuClick}
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Search */}
          <div className="relative ml-4 hidden md:block">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-neutral-400 dark:text-neutral-500" />
            </div>
            <input
              type="text"
              className="block w-72 pl-10 pr-4 py-2.5 border border-neutral-300 dark:border-slate-600 rounded-xl bg-neutral-50 dark:bg-slate-700/50 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent sm:text-sm transition-all duration-200"
              placeholder="Buscar..."
            />
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Theme toggle button */}
          <ThemeToggle />

          {/* Notifications */}
          <button className="relative p-2.5 text-neutral-600 dark:text-neutral-300 hover:text-primary-500 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-slate-700 rounded-xl focus:outline-none transition-all duration-200 group">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-danger-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-danger-500"></span>
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
