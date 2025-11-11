import { NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import User from "@/models/User"
import { auth } from "@/auth"
import type { AdminRole, AdminStatus } from "@/types/admin"

interface LeanUser {
  _id: string
  role: AdminRole
  status: AdminStatus
  department?: string
  emailVerified?: Date | null
  lastLogin?: Date | null
  createdAt?: Date
}

const toStringId = (value: unknown): string => {
  if (typeof value === "string") return value
  if (!value) return ""
  const hasToString = typeof (value as { toString?: () => string }).toString === "function"
  return hasToString ? (value as { toString: () => string }).toString() : ""
}

export async function GET() {
  try {
    const session = await auth()

    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const rawUsers = await User.find()
      .select("role status department emailVerified lastLogin createdAt")
      .lean()

    const users = rawUsers.reduce<LeanUser[]>((acc, doc) => {
      const typedDoc = doc as {
        _id?: unknown
        role?: AdminRole
        status?: AdminStatus
        department?: string
        emailVerified?: Date | null
        lastLogin?: Date | null
        createdAt?: Date
      }

      const id = toStringId(typedDoc._id)
      const role = typedDoc.role
      const status = typedDoc.status

      if (!id || !role || !status) {
        return acc
      }

      acc.push({
        _id: id,
        role,
        status,
        department: typedDoc.department,
        emailVerified: typedDoc.emailVerified ?? null,
        lastLogin: typedDoc.lastLogin ?? null,
        createdAt: typedDoc.createdAt,
      })

      return acc
    }, [])

    const total = users.length
    const active = users.filter((user) => user.status === "active").length
    const inactive = users.filter((user) => user.status === "inactive").length
    const pending = users.filter((user) => user.status === "pending").length
    const verified = users.filter((user) => Boolean(user.emailVerified)).length

    const now = new Date()
    const twentyFourHoursAgo = new Date(now)
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24)

    const recentLogins = users.filter((user) => {
      if (!user.lastLogin) return false
      const loginDate = new Date(user.lastLogin)
      return loginDate >= twentyFourHoursAgo
    }).length

    const verificationRate = total ? Math.round((verified / total) * 100) : 0
    const activeRate = total ? Math.round((active / total) * 100) : 0

    const thirtyDaysAgo = new Date(now)
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const sixtyDaysAgo = new Date(now)
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60)

    const createdInLast30Days = users.filter((user) => {
      if (!user.createdAt) return false
      const created = new Date(user.createdAt)
      return created >= thirtyDaysAgo
    }).length

    const createdInPrev30Days = users.filter((user) => {
      if (!user.createdAt) return false
      const created = new Date(user.createdAt)
      return created < thirtyDaysAgo && created >= sixtyDaysAgo
    }).length

    const growth = createdInPrev30Days
      ? Math.round(((createdInLast30Days - createdInPrev30Days) / createdInPrev30Days) * 100)
      : createdInLast30Days > 0
        ? 100
        : 0

    const roleBreakdown = users.reduce<Record<AdminRole, number>>(
      (acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1
        return acc
      },
      { admin: 0, fleet_manager: 0 },
    )

    const departmentBreakdown = users.reduce<Record<string, number>>((acc, user) => {
      if (user.department) {
        acc[user.department] = (acc[user.department] || 0) + 1
      }
      return acc
    }, {})

    const stats = {
      total,
      active,
      inactive,
      pending,
      verified,
      recentLogins,
      verificationRate,
      activeRate,
      growth,
      roleBreakdown,
      departmentBreakdown,
    }

    return NextResponse.json({ success: true, stats }, { status: 200 })
  } catch (error: any) {
    console.error("Get stats error:", error)
    return NextResponse.json({ success: false, error: error.message || "Failed to load stats" }, { status: 500 })
  }
}
