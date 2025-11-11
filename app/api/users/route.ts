import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import User from "@/models/User"
import { auth } from "@/auth"
import bcrypt from "bcryptjs"

// GET all users
export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const role = searchParams.get("role")

    let query: any = {}

    if (status && status !== "all") {
      query.status = status
    }

    if (role && role !== "all") {
      query.role = role
    }

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ users }, { status: 200 })
  } catch (error: any) {
    console.error("Get users error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// POST create new user
export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const body = await request.json()
    const { email, name, password, role, department, phone, notes, permissions } = body

    // Validate required fields
    if (!email || !name || !role || !department) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() })

    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    // Hash password if provided
    let hashedPassword
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10)
    }

    // Create user
    const user = await User.create({
      email: email.toLowerCase(),
      name,
      password: hashedPassword,
      role,
      department,
      phone,
      notes,
      status: password ? "active" : "pending",
      permissions,
      invitedBy: session.user.name,
    })

    const userObject = user.toObject()
    delete userObject.password

    return NextResponse.json({ user: userObject }, { status: 201 })
  } catch (error: any) {
    console.error("Create user error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
