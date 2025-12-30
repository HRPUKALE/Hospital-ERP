import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, LoginCredentials, AuthResponse } from '@/types/user'
import { authService } from '@/features/auth/services/authService'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (credentials: LoginCredentials, isSuperAdminLogin?: boolean) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials: LoginCredentials, isSuperAdminLogin: boolean = false) => {
        set({ isLoading: true, error: null })
        try {
          const response: AuthResponse = await authService.login(credentials, isSuperAdminLogin)
          
          // Update last login timestamp
          response.user.lastLogin = new Date()
          
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })
          localStorage.setItem('auth_token', response.token)
          localStorage.setItem('auth_user', JSON.stringify(response.user))
          
          console.log('Login successful:', { 
            role: response.user.role, 
            email: response.user.email,
            id: response.user.id 
          })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Login failed'
          console.error('Login error:', errorMessage, credentials)
          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
          })
          throw error
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        })
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')
      },

      refreshUser: async () => {
        const { user } = get()
        if (!user) return
        try {
          const updatedUser = await authService.getCurrentUser()
          set({ user: updatedUser })
        } catch (error) {
          console.error('Failed to refresh user:', error)
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

