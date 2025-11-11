import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import ServiceRequest from "@/models/ServiceRequest"
import { auth } from "@/auth"

// GET all service requests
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

    // Non-admin users only see their own requests
    if (session.user.role !== "admin") {
      query.userId = session.user.id
    }

    if (status && status !== "all") {
      query.status = status
    }

    const requests = await ServiceRequest.find(query)
      .populate("vehicleId", "vin licensePlate make model")
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ requests, success: true }, { status: 200 })
  } catch (error: any) {
    console.error("Get requests error:", error)
    return NextResponse.json({ error: error.message, success: false }, { status: 500 })
  }
}

// POST create new service request
export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const body = await request.json()
    const {
      vehicleId,
      serviceType,
      description,
      priority,
      scheduledDate,
      estimatedCost,
      notes,
    } = body

    // Validate required fields
    if (!vehicleId || !serviceType || !description) {
      return NextResponse.json({ error: "Missing required fields", success: false }, { status: 400 })
    }

    // Create service request
    const serviceRequest = await ServiceRequest.create({
      vehicleId,
      userId: session.user.id,
      serviceType,
      description,
      priority: priority || "medium",
      scheduledDate,
      estimatedCost,
      notes,
      status: "pending",
    })

    const populatedRequest = await ServiceRequest.findById(serviceRequest._id)
      .populate("vehicleId", "vin licensePlate make model")
      .populate("userId", "name email")

    return NextResponse.json({ request: populatedRequest, success: true }, { status: 201 })
  } catch (error: any) {
    console.error("Create request error:", error)
    return NextResponse.json({ error: error.message, success: false }, { status: 500 })
  }
}
