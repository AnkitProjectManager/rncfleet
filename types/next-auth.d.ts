import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: "admin" | "fleet_manager"
      department?: string
      authProvider: string
    } & DefaultSession["user"]
  }

  interface User {
    role?: "admin" | "fleet_manager"
    department?: string
    authProvider?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: "admin" | "fleet_manager"
    department?: string
    authProvider: string
  }
}
