/**
 * Validation and sanitization utilities for form inputs
 */

/**
 * Sanitizes a string by trimming whitespace and removing control characters
 */
export function sanitizeString(input: string): string {
  return input.trim().replace(/[\x00-\x1F\x7F]/g, "")
}

/**
 * Validates an email address
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validates password strength
 * Requirements: At least 8 characters, one uppercase, one lowercase, one number
 */
export function isValidPassword(password: string): {
  valid: boolean
  message?: string
} {
  if (password.length < 8) {
    return { valid: false, message: "Password must be at least 8 characters" }
  }

  if (!/[a-z]/.test(password)) {
    return { valid: false, message: "Password must contain a lowercase letter" }
  }

  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: "Password must contain an uppercase letter" }
  }

  if (!/\d/.test(password)) {
    return { valid: false, message: "Password must contain a number" }
  }

  return { valid: true }
}

/**
 * Escapes HTML special characters to prevent XSS attacks
 */
export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }
  return text.replace(/[&<>"']/g, (char) => map[char])
}

/**
 * Validates a numeric value is within range
 */
export function isValidNumber(
  value: string,
  min?: number,
  max?: number
): { valid: boolean; number?: number; message?: string } {
  const num = Number.parseInt(value, 10)

  if (isNaN(num)) {
    return { valid: false, message: "Must be a valid number" }
  }

  if (min !== undefined && num < min) {
    return { valid: false, message: `Must be at least ${min}` }
  }

  if (max !== undefined && num > max) {
    return { valid: false, message: `Must be no more than ${max}` }
  }

  return { valid: true, number: num }
}

/**
 * Validates a license plate format
 */
export function isValidLicensePlate(plate: string): boolean {
  // Basic validation - adjust based on your region's requirements
  const cleaned = plate.trim().toUpperCase()
  return cleaned.length >= 2 && cleaned.length <= 10
}

/**
 * Sanitizes and validates a name
 */
export function validateName(name: string): {
  valid: boolean
  sanitized?: string
  message?: string
} {
  const sanitized = sanitizeString(name)

  if (sanitized.length < 2) {
    return { valid: false, message: "Name must be at least 2 characters" }
  }

  if (sanitized.length > 100) {
    return { valid: false, message: "Name must be less than 100 characters" }
  }

  // Only allow letters, spaces, hyphens, and apostrophes
  if (!/^[a-zA-Z\s'-]+$/.test(sanitized)) {
    return {
      valid: false,
      message: "Name can only contain letters, spaces, hyphens, and apostrophes",
    }
  }

  return { valid: true, sanitized }
}

/**
 * Rate limiting helper - simple in-memory implementation
 */
class RateLimiter {
  private attempts: Map<string, number[]> = new Map()

  /**
   * Check if an identifier has exceeded rate limit
   * @param identifier - Unique identifier (e.g., IP, user ID, email)
   * @param maxAttempts - Maximum attempts allowed
   * @param windowMs - Time window in milliseconds
   */
  check(identifier: string, maxAttempts: number, windowMs: number): boolean {
    const now = Date.now()
    const attempts = this.attempts.get(identifier) || []

    // Filter out old attempts outside the window
    const recentAttempts = attempts.filter((time) => now - time < windowMs)

    if (recentAttempts.length >= maxAttempts) {
      return false // Rate limit exceeded
    }

    recentAttempts.push(now)
    this.attempts.set(identifier, recentAttempts)

    // Clean up old entries periodically
    if (Math.random() < 0.01) {
      this.cleanup(windowMs)
    }

    return true
  }

  private cleanup(windowMs: number): void {
    const now = Date.now()
    for (const [key, attempts] of this.attempts.entries()) {
      const validAttempts = attempts.filter((time) => now - time < windowMs)
      if (validAttempts.length === 0) {
        this.attempts.delete(key)
      } else {
        this.attempts.set(key, validAttempts)
      }
    }
  }
}

export const rateLimiter = new RateLimiter()
