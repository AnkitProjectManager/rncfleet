/**
 * Usage examples for validation and security utilities
 * 
 * This file demonstrates how to use the sanitization and validation
 * functions throughout the application.
 */

import {
  sanitizeString,
  isValidEmail,
  isValidPassword,
  escapeHtml,
  isValidNumber,
  validateName,
  rateLimiter,
} from "./validation"

import { sanitizers, generateSecureToken, hashPassword } from "./security"

// ============================================================================
// EXAMPLE 1: Login Form Validation
// ============================================================================

export function validateLoginInput(email: string, password: string) {
  const errors: string[] = []

  // Sanitize inputs
  const cleanEmail = sanitizeString(email).toLowerCase()

  // Validate email
  if (!isValidEmail(cleanEmail)) {
    errors.push("Invalid email address")
  }

  // Validate password (basic check for login)
  if (password.length < 6) {
    errors.push("Password is required")
  }

  // Rate limiting check (prevent brute force)
  if (!rateLimiter.check(cleanEmail, 5, 15 * 60 * 1000)) {
    errors.push("Too many login attempts. Please try again in 15 minutes.")
  }

  return {
    valid: errors.length === 0,
    errors,
    cleanEmail,
  }
}

// ============================================================================
// EXAMPLE 2: Signup Form Validation
// ============================================================================

export function validateSignupInput(
  name: string,
  email: string,
  password: string,
  confirmPassword: string
) {
  const errors: string[] = []

  // Validate name
  const nameResult = validateName(name)
  if (!nameResult.valid) {
    errors.push(nameResult.message!)
  }

  // Sanitize and validate email
  const cleanEmail = sanitizeString(email).toLowerCase()
  if (!isValidEmail(cleanEmail)) {
    errors.push("Invalid email address")
  }

  // Validate password strength
  const passwordResult = isValidPassword(password)
  if (!passwordResult.valid) {
    errors.push(passwordResult.message!)
  }

  // Check password confirmation
  if (password !== confirmPassword) {
    errors.push("Passwords do not match")
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitizedData: {
      name: nameResult.sanitized || name.trim(),
      email: cleanEmail,
    },
  }
}

// ============================================================================
// EXAMPLE 3: Vehicle Form Validation
// ============================================================================

export function validateVehicleInput(data: {
  name: string
  plate: string
  mileage: string
  fuelLevel: string
}) {
  const errors: Record<string, string> = {}

  // Validate name
  const cleanName = sanitizeString(data.name)
  if (cleanName.length < 3) {
    errors.name = "Vehicle name must be at least 3 characters"
  }

  // Validate plate
  const cleanPlate = sanitizeString(data.plate).toUpperCase()
  if (cleanPlate.length < 2 || cleanPlate.length > 10) {
    errors.plate = "License plate must be 2-10 characters"
  }

  // Validate mileage
  const mileageResult = isValidNumber(data.mileage, 0, 999999)
  if (!mileageResult.valid) {
    errors.mileage = mileageResult.message || "Invalid mileage"
  }

  // Validate fuel level
  const fuelResult = isValidNumber(data.fuelLevel, 0, 100)
  if (!fuelResult.valid) {
    errors.fuel = fuelResult.message || "Fuel level must be between 0 and 100"
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitizedData: {
      name: cleanName,
      plate: cleanPlate,
      mileage: mileageResult.number || 0,
      fuelLevel: fuelResult.number || 0,
    },
  }
}

// ============================================================================
// EXAMPLE 4: XSS Prevention in User-Generated Content
// ============================================================================

export function renderUserComment(comment: string): string {
  // Always escape HTML when displaying user-generated content
  return escapeHtml(sanitizeString(comment))
}

// Example usage in component:
// const safeComment = renderUserComment(userInput)
// <div dangerouslySetInnerHTML={{ __html: safeComment }} />
// Or better yet, just display as text without dangerouslySetInnerHTML

// ============================================================================
// EXAMPLE 5: File Upload Validation
// ============================================================================

export function validateFileUpload(file: File) {
  const MAX_SIZE = 5 * 1024 * 1024 // 5MB
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "application/pdf"]

  const errors: string[] = []

  // Check file size
  if (file.size > MAX_SIZE) {
    errors.push("File size must be less than 5MB")
  }

  // Check file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    errors.push("File type not allowed. Use JPEG, PNG, GIF, or PDF")
  }

  // Sanitize filename
  const safeFilename = sanitizers.filename(file.name)

  return {
    valid: errors.length === 0,
    errors,
    safeFilename,
  }
}

// ============================================================================
// EXAMPLE 6: API Request Data Sanitization
// ============================================================================

export function sanitizeApiRequest(data: Record<string, any>) {
  const sanitized: Record<string, any> = {}

  for (const [key, value] of Object.entries(data)) {
    if (typeof value === "string") {
      // Sanitize string values
      sanitized[key] = sanitizeString(value)
    } else if (typeof value === "number") {
      // Validate numbers
      if (isFinite(value) && !isNaN(value)) {
        sanitized[key] = value
      }
    } else if (typeof value === "boolean") {
      sanitized[key] = value
    } else if (Array.isArray(value)) {
      // Recursively sanitize arrays
      sanitized[key] = value.map((item) =>
        typeof item === "string" ? sanitizeString(item) : item
      )
    }
    // Ignore other types (objects, functions, etc.)
  }

  return sanitized
}

// ============================================================================
// EXAMPLE 7: Secure Token Generation
// ============================================================================

export async function createPasswordResetToken(userId: string) {
  const token = generateSecureToken(32)
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

  // In production, store this in database with user ID
  return {
    token,
    userId,
    expiresAt,
  }
}

// ============================================================================
// EXAMPLE 8: Password Hashing (Client-side demo only)
// ============================================================================

export async function securePasswordStorage(password: string) {
  // This is for demo purposes only
  // In production, NEVER hash passwords on the client side
  // Always hash on the server using bcrypt or argon2

  const passwordCheck = isValidPassword(password)
  if (!passwordCheck.valid) {
    throw new Error(passwordCheck.message)
  }

  const hashedPassword = await hashPassword(password)
  return hashedPassword
}

// ============================================================================
// EXAMPLE 9: Search Input Sanitization
// ============================================================================

export function sanitizeSearchQuery(query: string): string {
  // Remove special characters that could be used for injection
  const sanitized = sanitizeString(query)

  // Limit length
  const maxLength = 100
  const trimmed = sanitized.substring(0, maxLength)

  // Remove multiple spaces
  const normalized = trimmed.replace(/\s+/g, " ")

  return normalized
}

// ============================================================================
// EXAMPLE 10: Admin Action Validation with Rate Limiting
// ============================================================================

export function validateAdminAction(adminId: string, action: string) {
  // Rate limit admin actions to prevent abuse
  const MAX_ACTIONS = 10
  const WINDOW_MS = 60 * 1000 // 1 minute

  if (!rateLimiter.check(`admin:${adminId}:${action}`, MAX_ACTIONS, WINDOW_MS)) {
    return {
      allowed: false,
      error: "Too many actions. Please slow down.",
    }
  }

  return {
    allowed: true,
  }
}

// ============================================================================
// EXAMPLE 11: URL Validation for External Links
// ============================================================================

export function validateExternalUrl(url: string) {
  const sanitizedUrl = sanitizers.url(url)

  if (!sanitizedUrl) {
    return {
      valid: false,
      error: "Invalid URL format",
    }
  }

  // Check for suspicious URLs
  const suspiciousPatterns = [
    /javascript:/i,
    /data:/i,
    /vbscript:/i,
    /file:/i,
  ]

  for (const pattern of suspiciousPatterns) {
    if (pattern.test(sanitizedUrl)) {
      return {
        valid: false,
        error: "Suspicious URL detected",
      }
    }
  }

  return {
    valid: true,
    url: sanitizedUrl,
  }
}

// ============================================================================
// EXAMPLE 12: Form Submission with Complete Validation
// ============================================================================

export async function processFormSubmission(formData: {
  name: string
  email: string
  message: string
}) {
  try {
    // Validate name
    const nameResult = validateName(formData.name)
    if (!nameResult.valid) {
      throw new Error(nameResult.message)
    }

    // Validate email
    const cleanEmail = sanitizeString(formData.email).toLowerCase()
    if (!isValidEmail(cleanEmail)) {
      throw new Error("Invalid email address")
    }

    // Sanitize message
    const cleanMessage = sanitizeString(formData.message)
    if (cleanMessage.length < 10) {
      throw new Error("Message must be at least 10 characters")
    }
    if (cleanMessage.length > 1000) {
      throw new Error("Message must be less than 1000 characters")
    }

    // Rate limiting
    if (!rateLimiter.check(cleanEmail, 3, 60 * 60 * 1000)) {
      throw new Error("Too many submissions. Please try again later.")
    }

    // Return sanitized data
    return {
      success: true,
      data: {
        name: nameResult.sanitized!,
        email: cleanEmail,
        message: cleanMessage,
      },
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Validation failed",
    }
  }
}
