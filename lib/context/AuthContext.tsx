'use client'

// Frontend-only auth context. Simulates login/logout and persists the
// "logged in" user in localStorage. No JWT, no backend.

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react'
import {
  login as apiLogin,
  signup as apiSignup,
  type AuthUser,
} from '@/lib/api/client'

const STORAGE_KEY = 'asm_demo_user'

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  signup: (name: string, email: string, password: string) => Promise<AuthUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Hydrate from localStorage on mount.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setUser(JSON.parse(stored) as AuthUser)
    } catch {
      // ignore malformed storage
    } finally {
      setIsLoading(false)
    }
  }, [])

  const persist = useCallback((next: AuthUser | null) => {
    setUser(next)
    try {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore storage errors
    }
  }, [])

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiLogin(email, password)
      persist(res.data)
      return res.data
    },
    [persist],
  )

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await apiSignup(name, email, password)
      persist(res.data)
      return res.data
    },
    [persist],
  )

  const logout = useCallback(() => {
    persist(null)
  }, [persist])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
