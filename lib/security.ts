/**
 * Security utilities and constants for the application
 */

/**
 * Security headers configuration for Next.js
 * These should be added to next.config.mjs
 */
export const securityHeaders = [
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-XSS-Protection",
    value: "1; mode=block",
  },
  {
    key: "Referrer-Policy",
    value: "origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
]

/**
 * Content Security Policy configuration
 */
export const contentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  font-src 'self' data:;
  connect-src 'self';
  frame-ancestors 'self';
  base-uri 'self';
  form-action 'self';
`
  .replace(/\s{2,}/g, " ")
  .trim()

/**
 * Constant-time string comparison to prevent timing attacks
 */
export function constantTimeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false
  }

  let result = 0
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }

  return result === 0
}

/**
 * Generate a cryptographically secure random token
 */
export function generateSecureToken(length: number = 32): string {
  const array = new Uint8Array(length)
  crypto.getRandomValues(array)
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("")
}

/**
 * Hash a password using Web Crypto API (for demo purposes)
 * In production, use a proper backend with bcrypt/argon2
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest("SHA-256", data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((byte) => byte.toString(16).padStart(2, "0")).join("")
}

/**
 * Validate and sanitize URLs to prevent open redirect vulnerabilities
 */
export function isValidRedirectUrl(url: string, allowedDomains: string[]): boolean {
  try {
    const parsedUrl = new URL(url, window.location.origin)

    // Only allow relative URLs or URLs from allowed domains
    if (parsedUrl.origin === window.location.origin) {
      return true
    }

    return allowedDomains.some((domain) => parsedUrl.hostname === domain)
  } catch {
    return false
  }
}

/**
 * Prevent clickjacking by checking if the page is framed
 */
export function preventClickjacking(): void {
  if (typeof window !== "undefined") {
    if (window.self !== window.top) {
      // Page is in an iframe
      window.top?.location.replace(window.self.location.href)
    }
  }
}

/**
 * Session timeout configuration (in milliseconds)
 */
export const SESSION_TIMEOUT = 30 * 60 * 1000 // 30 minutes
export const SESSION_WARNING_TIME = 5 * 60 * 1000 // 5 minutes before timeout

/**
 * Security constants
 */
export const SECURITY_CONSTANTS = {
  MIN_PASSWORD_LENGTH: 8,
  MAX_LOGIN_ATTEMPTS: 5,
  LOGIN_LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
  PASSWORD_RESET_TOKEN_EXPIRY: 60 * 60 * 1000, // 1 hour
  MAX_FILE_UPLOAD_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_FILE_TYPES: ["image/jpeg", "image/png", "image/gif", "application/pdf"],
} as const

/**
 * Input sanitization for different contexts
 */
export const sanitizers = {
  /**
   * Sanitize for HTML context
   */
  html: (input: string): string => {
    return input
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;")
      .replace(/\//g, "&#x2F;")
  },

  /**
   * Sanitize for SQL (basic - use parameterized queries instead)
   */
  sql: (input: string): string => {
    return input.replace(/['";\\]/g, "")
  },

  /**
   * Sanitize for file names
   */
  filename: (input: string): string => {
    return input
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/\.{2,}/g, ".")
      .substring(0, 255)
  },

  /**
   * Sanitize for URLs
   */
  url: (input: string): string => {
    try {
      const url = new URL(input)
      // Only allow http and https protocols
      if (!["http:", "https:"].includes(url.protocol)) {
        return ""
      }
      return url.toString()
    } catch {
      return ""
    }
  },
}

/**
 * Check if the browser has required security features
 */
export function checkBrowserSecurityFeatures(): {
  supported: boolean
  missing: string[]
} {
  const missing: string[] = []

  if (typeof window === "undefined") {
    return { supported: true, missing: [] }
  }

  if (!window.crypto || !window.crypto.subtle) {
    missing.push("Web Crypto API")
  }

  if (!window.localStorage) {
    missing.push("Local Storage")
  }

  if (!window.sessionStorage) {
    missing.push("Session Storage")
  }

  return {
    supported: missing.length === 0,
    missing,
  }
}
