import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import Quotation from "@/models/Quotation"
import { auth } from "@/auth"

// GET all quotations
export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    let query: any = {}

    // Non-admin users only see their own quotations
    if (session.user.role !== "admin") {
      query.userId = session.user.id
    }

    if (status && status !== "all") {
      query.status = status
    }

    const quotations = await Quotation.find(query)
      .populate("userId", "name email")
      .populate("vehicles", "vin licensePlate make model")
      .populate("approvedBy", "name")
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ quotations, success: true }, { status: 200 })
  } catch (error: any) {
    console.error("Get quotations error:", error)
    return NextResponse.json({ error: error.message, success: false }, { status: 500 })
  }
}

// POST create new quotation
export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const body = await request.json()
    const { vehicles, services, totalAmount, validUntil, notes } = body

    // Validate required fields
    if (!vehicles || !services || !totalAmount) {
      return NextResponse.json({ error: "Missing required fields", success: false }, { status: 400 })
    }

    // Create quotation
    const quotation = await Quotation.create({
      userId: session.user.id,
      vehicles,
      services,
      totalAmount,
      validUntil: validUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      notes,
      status: "pending",
    })

    const populatedQuotation = await Quotation.findById(quotation._id)
      .populate("userId", "name email")
      .populate("vehicles", "vin licensePlate make model")

    return NextResponse.json({ quotation: populatedQuotation, success: true }, { status: 201 })
  } catch (error: any) {
    console.error("Create quotation error:", error)
    return NextResponse.json({ error: error.message, success: false }, { status: 500 })
  }
}
