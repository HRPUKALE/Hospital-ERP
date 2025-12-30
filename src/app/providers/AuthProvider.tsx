import { ReactNode, useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'

export function AuthProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user, refreshUser } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user is authenticated on mount
    const token = localStorage.getItem('auth_token')
    const persistedUser = localStorage.getItem('auth_user')
    
    // Restore user from persisted state if available
    if (token && persistedUser && !user) {
      try {
        const parsedUser = JSON.parse(persistedUser)
        // Directly set the user without calling login API
        useAuthStore.setState({
          user: parsedUser,
          token: token,
          isAuthenticated: true,
        })
      } catch (error) {
        console.error('Failed to restore user from storage:', error)
      }
    }
    
    // Refresh user data if we have both token and user
    if (token && user) {
      refreshUser().catch((error) => {
        console.error('Failed to refresh user:', error)
        // Don't logout on refresh failure - user might still be valid
      })
    }
  }, [user, refreshUser])

  // Session timeout handler (15 minutes)
  useEffect(() => {
    if (!isAuthenticated) return

    let timeoutId: NodeJS.Timeout
    const resetTimeout = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        // Session expired - check user role before logout
        const currentUser = useAuthStore.getState().user
        const isSuperAdmin = currentUser?.role === 'super-admin'
        // Store role before logout
        if (currentUser?.role) {
          localStorage.setItem('last_user_role', currentUser.role)
        }
        useAuthStore.getState().logout()
        navigate(isSuperAdmin ? '/superadmin-login' : '/login', { replace: true })
      }, 15 * 60 * 1000) // 15 minutes
    }

    // Reset on user activity
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart']
    events.forEach((event) => {
      document.addEventListener(event, resetTimeout, { passive: true })
    })

    resetTimeout()

    return () => {
      clearTimeout(timeoutId)
      events.forEach((event) => {
        document.removeEventListener(event, resetTimeout)
      })
    }
  }, [isAuthenticated, navigate, user])

  return <>{children}</>
}

