// OTP Service for Super Admin Authentication
// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Store OTPs in memory (in production, this would be in a secure backend)
const otpStore = new Map<string, { code: string; expiresAt: number; attempts: number }>()

// OTP expiration time: 5 minutes
const OTP_EXPIRY_TIME = 5 * 60 * 1000
// Max verification attempts: 3
const MAX_ATTEMPTS = 3

export const otpService = {
  /**
   * Generate and send OTP to email/mobile
   */
  async sendOTP(emailOrMobile: string): Promise<{ success: boolean; message: string; otp?: string }> {
    await delay(1000) // Simulate network delay

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const isEmail = emailRegex.test(emailOrMobile)

    if (!isEmail && !/^\d{10}$/.test(emailOrMobile)) {
      return {
        success: false,
        message: 'Please enter a valid email address or 10-digit mobile number',
      }
    }

    // Check if user is Super Admin
    const normalizedEmail = emailOrMobile.toLowerCase().trim()
    if (!normalizedEmail.includes('super') && !normalizedEmail.includes('superadmin')) {
      return {
        success: false,
        message: 'This portal is restricted to Super Administrators only',
      }
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = Date.now() + OTP_EXPIRY_TIME

    // Store OTP (normalize key: lowercase and trim)
    const normalizedKey = emailOrMobile.toLowerCase().trim()
    otpStore.set(normalizedKey, {
      code: otp,
      expiresAt,
      attempts: 0,
    })
    
    // Debug logging (remove in production)
    if (process.env.NODE_ENV === 'development') {
      console.log('[OTP Debug] OTP sent:', {
        key: normalizedKey,
        otp,
        expiresAt: new Date(expiresAt).toISOString(),
      })
    }

    // In production, this would send OTP via email/SMS
    // For demo, we'll return it (in production, never return OTP)
    console.log(`[DEMO] OTP for ${emailOrMobile}: ${otp}`)

    return {
      success: true,
      message: `OTP sent to ${isEmail ? 'email' : 'mobile'}. Check your ${isEmail ? 'inbox' : 'messages'}.`,
      otp: process.env.NODE_ENV === 'development' ? otp : undefined, // Only show in dev
    }
  },

  /**
   * Verify OTP
   */
  async verifyOTP(emailOrMobile: string, otp: string): Promise<{ success: boolean; message: string }> {
    await delay(800) // Simulate network delay

    // Normalize the key (lowercase and trim) to match how it was stored
    const key = emailOrMobile.toLowerCase().trim()
    const stored = otpStore.get(key)
    
    // Debug logging (remove in production)
    if (process.env.NODE_ENV === 'development') {
      console.log('[OTP Debug] Verifying OTP:', {
        key,
        storedCode: stored?.code,
        providedOtp: otp,
        match: stored?.code === otp,
        allKeys: Array.from(otpStore.keys()),
      })
    }

    if (!stored) {
      return {
        success: false,
        message: 'OTP not found. Please request a new OTP.',
      }
    }

    // Check if OTP expired
    if (Date.now() > stored.expiresAt) {
      otpStore.delete(key)
      return {
        success: false,
        message: 'OTP has expired. Please request a new one.',
      }
    }

    // Check max attempts
    if (stored.attempts >= MAX_ATTEMPTS) {
      otpStore.delete(key)
      return {
        success: false,
        message: 'Maximum verification attempts exceeded. Please request a new OTP.',
      }
    }

    // Increment attempts
    stored.attempts++

    // Verify OTP
    if (stored.code !== otp) {
      return {
        success: false,
        message: `Invalid OTP. ${MAX_ATTEMPTS - stored.attempts + 1} attempt(s) remaining.`,
      }
    }

    // OTP verified successfully - remove from store
    otpStore.delete(key)

    return {
      success: true,
      message: 'OTP verified successfully',
    }
  },

  /**
   * Resend OTP
   */
  async resendOTP(emailOrMobile: string): Promise<{ success: boolean; message: string; otp?: string }> {
    // Remove existing OTP (normalize key)
    otpStore.delete(emailOrMobile.toLowerCase().trim())
    // Send new OTP
    return this.sendOTP(emailOrMobile)
  },

  /**
   * Clear expired OTPs (cleanup function)
   */
  clearExpiredOTPs(): void {
    const now = Date.now()
    for (const [key, value] of otpStore.entries()) {
      if (now > value.expiresAt) {
        otpStore.delete(key)
      }
    }
  },
}

// Cleanup expired OTPs every minute
if (typeof window !== 'undefined') {
  setInterval(() => {
    otpService.clearExpiredOTPs()
  }, 60 * 1000)
}

