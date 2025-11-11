import type { NextAuthConfig } from "next-auth"
import Google from "next-auth/providers/google"
import Credentials from "next-auth/providers/credentials"
import { isValidEmail } from "@/lib/validation"
import dbConnect from "@/lib/mongodb"
import User from "@/models/User"
import bcrypt from "bcryptjs"

export const authConfig: NextAuthConfig = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const email = credentials.email as string
        const password = credentials.password as string

        // Validate email format
        if (!isValidEmail(email)) {
          return null
        }

        // Validate password length
        if (password.length < 6) {
          return null
        }

        try {
          await dbConnect()

          const user = await User.findOne({ email: email.toLowerCase() }).select("+password")

          if (!user || !user.password) {
            return null
          }

          const isPasswordValid = await bcrypt.compare(password, user.password)

          if (!isPasswordValid) {
            return null
          }

          // Update last login
          await User.findByIdAndUpdate(user._id, { lastLogin: new Date() })

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role,
            image: user.image,
          }
        } catch (error) {
          console.error("Auth error:", error)
          return null
        }
      },
    }),
  ],
  pages: {
    signIn: "/login",
    signOut: "/login",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        await dbConnect()
        const dbUser = await User.findOne({ email: user.email })

        if (dbUser) {
          token.id = dbUser._id.toString()
          token.role = dbUser.role
          token.department = dbUser.department
          token.authProvider = account?.provider || "credentials"
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as "admin" | "fleet_manager"
        session.user.department = token.department as string
        session.user.authProvider = token.authProvider as string
      }
      return session
    },
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          await dbConnect()

          const existingUser = await User.findOne({ email: user.email })

          if (!existingUser) {
            // Create new user for Google sign-in
            await User.create({
              name: user.name,
              email: user.email,
              image: user.image,
              role: "fleet_manager",
              department: "Fleet Operations",
              status: "active",
              emailVerified: new Date(),
              lastLogin: new Date(),
              permissions: {
                manageUsers: false,
                manageVehicles: true,
                manageServices: true,
                manageQuotations: true,
                manageFleetControls: false,
                viewReports: true,
                manageBilling: false,
                exportData: true,
              },
            })
          } else {
            // Update last login
            await User.findByIdAndUpdate(existingUser._id, { lastLogin: new Date() })
          }
        } catch (error) {
          console.error("Google sign-in error:", error)
          return false
        }
      }
      return true
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
}
