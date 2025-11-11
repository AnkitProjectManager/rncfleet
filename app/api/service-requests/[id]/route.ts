import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import ServiceRequest from "@/models/ServiceRequest"
import { auth } from "@/auth"

// GET single service request
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const { id } = await context.params

    const serviceRequest = await ServiceRequest.findById(id)
      .populate("vehicleId", "vin licensePlate make model")
      .populate("userId", "name email")
      .lean()

    if (!serviceRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 })
    }

    return NextResponse.json({ request: serviceRequest, success: true }, { status: 200 })
  } catch (error: any) {
    console.error("Get request error:", error)
    return NextResponse.json({ error: error.message, success: false }, { status: 500 })
  }
}

// PATCH update service request
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const body = await request.json()

    // If status is being changed to completed, add completedDate
    if (body.status === "completed" && !body.completedDate) {
      body.completedDate = new Date()
    }

    const { id } = await context.params

    const serviceRequest = await ServiceRequest.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    })
      .populate("vehicleId", "vin licensePlate make model")
      .populate("userId", "name email")

    if (!serviceRequest) {
      return NextResponse.json({ error: "Request not found", success: false }, { status: 404 })
    }

    return NextResponse.json({ request: serviceRequest, success: true }, { status: 200 })
  } catch (error: any) {
    console.error("Update request error:", error)
    return NextResponse.json({ error: error.message, success: false }, { status: 500 })
  }
}

// DELETE service request
export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const { id } = await context.params

    const serviceRequest = await ServiceRequest.findByIdAndDelete(id)

    if (!serviceRequest) {
      return NextResponse.json({ error: "Request not found", success: false }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: "Request deleted successfully" }, { status: 200 })
  } catch (error: any) {
    console.error("Delete request error:", error)
    return NextResponse.json({ error: error.message, success: false }, { status: 500 })
  }
}
