# Quick Reference Guide - Security Utilities

## Import Statements

```typescript
// Validation utilities
import {
  sanitizeString,
  isValidEmail,
  isValidPassword,
  escapeHtml,
  isValidNumber,
  validateName,
  rateLimiter,
} from "@/lib/validation"

// Security utilities
import {
  sanitizers,
  generateSecureToken,
  hashPassword,
  constantTimeCompare,
  isValidRedirectUrl,
  preventClickjacking,
} from "@/lib/security"
```

## Common Validation Patterns

### ✅ Email Validation
```typescript
const cleanEmail = sanitizeString(email).toLowerCase()
if (!isValidEmail(cleanEmail)) {
  // Handle error
}
```

### ✅ Password Validation
```typescript
const result = isValidPassword(password)
if (!result.valid) {
  console.error(result.message) // User-friendly error message
}
```

### ✅ Name Validation
```typescript
const result = validateName(name)
if (!result.valid) {
  console.error(result.message)
} else {
  const safeName = result.sanitized // Use sanitized version
}
```

### ✅ Number Validation
```typescript
const result = isValidNumber(value, 0, 100) // min: 0, max: 100
if (!result.valid) {
  console.error(result.message)
} else {
  const num = result.number // Parsed number
}
```

### ✅ HTML Escaping (XSS Prevention)
```typescript
const safeHtml = escapeHtml(userInput)
// Now safe to display
```

### ✅ Rate Limiting
```typescript
const identifier = user.email // or IP address
const maxAttempts = 5
const windowMs = 15 * 60 * 1000 // 15 minutes

if (!rateLimiter.check(identifier, maxAttempts, windowMs)) {
  // Rate limit exceeded
  return "Too many attempts. Try again later."
}
```

## Form Validation Example

```typescript
function validateForm(data: FormData) {
  const errors: Record<string, string> = {}

  // Email
  const email = sanitizeString(data.email).toLowerCase()
  if (!isValidEmail(email)) {
    errors.email = "Invalid email address"
  }

  // Password
  const passwordResult = isValidPassword(data.password)
  if (!passwordResult.valid) {
    errors.password = passwordResult.message!
  }

  // Name
  const nameResult = validateName(data.name)
  if (!nameResult.valid) {
    errors.name = nameResult.message!
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitizedData: {
      email,
      name: nameResult.sanitized || data.name,
    },
  }
}
```

## Secure ID Generation

```typescript
// ❌ NEVER do this
const id = Math.random().toString(36).substr(2, 9)

// ✅ Always do this
const id = crypto.randomUUID()
```

## Secure Token Generation

```typescript
const token = generateSecureToken(32) // 32 bytes = 64 hex characters
```

## Context-Specific Sanitization

```typescript
// HTML context
const safeHtml = sanitizers.html(userInput)

// SQL context (use parameterized queries instead!)
const safeSql = sanitizers.sql(userInput)

// Filename
const safeFilename = sanitizers.filename(userInput)

// URL
const safeUrl = sanitizers.url(userInput)
```

## Security Constants

```typescript
import { SECURITY_CONSTANTS } from "@/lib/security"

// Use constants instead of magic numbers
if (password.length < SECURITY_CONSTANTS.MIN_PASSWORD_LENGTH) {
  // Error
}

if (attempts > SECURITY_CONSTANTS.MAX_LOGIN_ATTEMPTS) {
  // Lock out
}
```

## Component with Error Boundary

```typescript
import { ErrorBoundary } from "@/components/error-boundary"

function MyPage() {
  return (
    <ErrorBoundary>
      <YourComponent />
    </ErrorBoundary>
  )
}
```

## Security Headers (next.config.mjs)

```javascript
// Already configured in your next.config.mjs
async headers() {
  return [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        // ... more headers
      ],
    },
  ]
}
```

## Common Mistakes to Avoid

### ❌ DON'T
```typescript
// Don't use Math.random() for IDs
const id = Math.random().toString(36)

// Don't trust user input
const query = `SELECT * FROM users WHERE email = '${email}'`

// Don't render unsanitized HTML
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// Don't hardcode secrets
const API_KEY = "sk_live_1234567890"

// Don't validate only on client-side
if (email.includes("@")) { /* submit */ }
```

### ✅ DO
```typescript
// Use crypto.randomUUID()
const id = crypto.randomUUID()

// Use parameterized queries
const query = "SELECT * FROM users WHERE email = ?"
db.query(query, [sanitizeString(email)])

// Sanitize before rendering
<div>{escapeHtml(userInput)}</div>

// Use environment variables
const API_KEY = process.env.API_KEY

// Validate on both client AND server
const result = isValidEmail(sanitizeString(email).toLowerCase())
```

## Quick Security Checklist

### Authentication
- [ ] No hardcoded passwords
- [ ] Strong password requirements (8+ chars, mixed case, numbers)
- [ ] Email validation
- [ ] Rate limiting on login attempts
- [ ] Secure ID generation (crypto.randomUUID)

### Input Handling
- [ ] Sanitize all user inputs
- [ ] Validate data types and ranges
- [ ] Escape HTML for display
- [ ] Use context-specific sanitization

### Security Headers
- [ ] X-Frame-Options: SAMEORIGIN
- [ ] X-Content-Type-Options: nosniff
- [ ] X-XSS-Protection: 1; mode=block
- [ ] Referrer-Policy configured
- [ ] Permissions-Policy configured

### Error Handling
- [ ] Error boundaries implemented
- [ ] User-friendly error messages
- [ ] No sensitive info in errors (production)
- [ ] Proper logging

### Code Quality
- [ ] TypeScript strict mode enabled
- [ ] No build errors ignored
- [ ] Comprehensive validation
- [ ] Documentation complete

## Need Help?

1. **Detailed Documentation**: See `SECURITY_REPORT.md`
2. **Usage Examples**: See `lib/validation-examples.ts`
3. **Summary**: See `SANITIZATION_SUMMARY.md`

## Production Deployment

Before deploying:
1. ✅ Review production checklist in `SANITIZATION_SUMMARY.md`
2. ✅ Implement backend authentication
3. ✅ Set up HTTPS/TLS
4. ✅ Configure environment variables
5. ✅ Enable server-side validation
6. ✅ Set up monitoring and logging
7. ✅ Run security audit (`npm audit`)
8. ✅ Test in staging environment

---

**Remember**: Client-side validation is for UX only. Always validate on the server!
