import { NextResponse } from "next/server"
import type { AdminUser } from "@/lib/store"

// In a real app, this would use a database like PostgreSQL, MongoDB, etc.
// For now, we'll use an in-memory store that persists during the server session
let admins: AdminUser[] = []

export async function GET() {
  try {
    return NextResponse.json({ admins, success: true })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch admins", success: false },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Validate required fields
    if (!body.email || !body.name || !body.role || !body.department) {
      return NextResponse.json(
        { error: "Missing required fields", success: false },
        { status: 400 }
      )
    }

    // Check if email already exists
    if (admins.some((a) => a.email === body.email)) {
      return NextResponse.json(
        { error: "Email already exists", success: false },
        { status: 409 }
      )
    }

    const newAdmin: AdminUser = {
      id: crypto.randomUUID(),
      email: body.email,
      name: body.name,
      role: body.role,
      department: body.department,
      phone: body.phone || "",
      createdAt: new Date().toISOString().split("T")[0],
      status: body.status || "active",
      emailVerified: body.emailVerified || false,
      permissions: body.permissions,
      invitedBy: body.invitedBy,
      notes: body.notes || "",
      lastLogin: body.lastLogin,
    }

    admins.push(newAdmin)

    return NextResponse.json({ admin: newAdmin, success: true }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create admin", success: false },
      { status: 500 }
    )
  }
}
