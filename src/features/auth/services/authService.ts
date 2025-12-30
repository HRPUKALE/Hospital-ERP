import { LoginCredentials, AuthResponse, User } from '@/types/user'
import { getMockUsers } from '@/services/mock/staffData'

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const authService = {
  async login(credentials: LoginCredentials, isSuperAdminLogin: boolean = false): Promise<AuthResponse> {
    await delay(800) // Simulate network delay

    // For Super Admin / Hospital Admin OTP login, password is 'otp-verified'
    // For normal login, check password
    if (isSuperAdminLogin || credentials.password === 'otp-verified') {
      // In a real app, verify OTP here
      if (credentials.password !== 'otp-verified' && !credentials.otp) {
        throw new Error('OTP verification required.')
      }
    } else {
      // Check password for normal login
      if (credentials.password !== 'password123') {
        throw new Error('Invalid password. Use "password123" for demo')
      }
    }

    const users = getMockUsers()
    const emailOrMobile = credentials.emailOrMobile.toLowerCase().trim()

    // First try exact match (email or mobile)
    let user = users.find(
      (u) =>
        u.email?.toLowerCase() === emailOrMobile ||
        u.mobile === emailOrMobile
    )

    // If no exact match, try partial match for easier demo
    if (!user) {
      user = users.find((u) => {
        const emailMatch = u.email?.toLowerCase().includes(emailOrMobile)
        const mobileMatch = u.mobile?.includes(emailOrMobile)
        const roleMatch =
          (emailOrMobile.includes('admin') && !emailOrMobile.includes('super') && u.role === 'hospital-admin') ||
          (emailOrMobile.includes('super') && u.role === 'super-admin') ||
          (emailOrMobile.includes('doctor') && u.role === 'doctor') ||
          (emailOrMobile.includes('nurse') && u.role === 'nurse') ||
          (emailOrMobile.includes('receptionist') && u.role === 'receptionist') ||
          (emailOrMobile.includes('pharmacist') && u.role === 'pharmacist') ||
          (emailOrMobile.includes('lab') && u.role === 'lab-technician') ||
          (emailOrMobile.includes('patient') && u.role === 'patient')

        return emailMatch || mobileMatch || roleMatch
      })
    }

    if (!user) {
      // Provide helpful error message with available hospital admin emails
      const hospitalAdminEmails = users
        .filter(u => u.role === 'hospital-admin')
        .slice(0, 3)
        .map(u => u.email)
        .join(', ')
      throw new Error(`User not found. Hospital Admin emails: ${hospitalAdminEmails}. Use password "password123"`)
    }

    // Security check: Super Admin can only login from superadmin-login route
    if (user.role === 'super-admin' && !isSuperAdminLogin) {
      throw new Error('Super Admin access is restricted. Please use the Super Admin login portal.')
    }

    // Security check: Non-Super Admin cannot login from superadmin-login route
    if (user.role !== 'super-admin' && isSuperAdminLogin) {
      throw new Error('This portal is restricted to Super Administrators only.')
    }

    // Update last login
    user.lastLogin = new Date()

    const token = `mock_token_${user.id}_${Date.now()}`

    return {
      user,
      token,
      expiresIn: 3600,
    }
  },

  async getCurrentUser(): Promise<User> {
    await delay(300)
    const token = localStorage.getItem('auth_token')
    if (!token) {
      throw new Error('Not authenticated')
    }

    // ALWAYS prefer persisted user to prevent profile changes
    const persistedUser = localStorage.getItem('auth_user')
    if (persistedUser) {
      try {
        const user = JSON.parse(persistedUser)
        // Verify the user ID matches the token
        const parts = token.split('_')
        const userId = parts.length >= 3 ? parts.slice(2, -1).join('_') : parts[2]

        if (user.id === userId) {
          return user
        }
      } catch {
        // If parsing fails, continue to fallback
      }
    }

    // Fallback: Extract user from token and find in mock users
    const parts = token.split('_')
    const userId = parts.length >= 3 ? parts.slice(2, -1).join('_') : parts[2]

    const users = getMockUsers()
    const user = users.find((u) => u.id === userId)

    if (!user) {
      throw new Error('User not found')
    }

    // Update persisted user to prevent future changes
    localStorage.setItem('auth_user', JSON.stringify(user))
    return user
  },

  async logout(): Promise<void> {
    await delay(200)
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  },

  async verifyMFA(code: string): Promise<boolean> {
    await delay(500)
    // Mock MFA - accept any 6-digit code
    return /^\d{6}$/.test(code)
  },
}

