'use client'

import { ReactNode, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  Clock,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import ThemeToggle from '@/components/shared/ThemeToggle'
import { useAuth } from '@/lib/context/AuthContext'

const navItems = [
  { href: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/admin/appointments', label: 'Appointments', icon: CalendarCheck },
  { href: '/dashboard/admin/patients', label: 'Patients', icon: Users },
  { href: '/dashboard/admin/availability', label: 'Availability', icon: Clock },
]

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()

  const displayName = user?.role === 'admin' ? user.name : 'Miss Pooja Ghadge'
  const initials = user?.role === 'admin' ? user.avatarInitials : 'PG'

  const handleLogout = () => {
    logout()
    router.push('/auth/login')
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <motion.aside
        className={`fixed md:relative top-16 md:top-0 left-0 h-[calc(100vh-64px)] md:h-screen w-64 bg-background border-r border-border/50 z-40 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } transition-transform duration-300`}
      >
        <nav className="p-6 space-y-2 h-full flex flex-col">
          <div className="mb-2 px-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Admin Panel
            </p>
          </div>
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive =
              item.href === '/dashboard/admin'
                ? pathname === item.href
                : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
                onClick={() => setIsSidebarOpen(false)}
              >
                <Icon
                  size={20}
                  className={isActive ? 'text-primary' : 'group-hover:text-primary transition-colors'}
                />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            )
          })}

          <div className="flex-1" />

          <div className="space-y-2 pt-4 border-t border-border/50">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all group"
            >
              <LogOut size={20} className="group-hover:text-destructive transition-colors" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </nav>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 border-b border-border/50 bg-background/80 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden inline-flex items-center justify-center rounded-lg hover:bg-muted p-2"
              aria-label="Toggle sidebar"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 className="text-lg font-semibold text-foreground hidden sm:block">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="flex items-center gap-3 pl-4 border-l border-border/50">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm">
                {initials}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-foreground">{displayName}</p>
                <p className="text-xs text-muted-foreground">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
