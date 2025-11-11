import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import Vehicle from "@/models/Vehicle"
import { auth } from "@/auth"

// GET all vehicles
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

    // Non-admin users only see their own vehicles
    if (session.user.role !== "admin") {
      query.userId = session.user.id
    }

    if (status && status !== "all") {
      query.status = status
    }

    const vehicles = await Vehicle.find(query)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ vehicles, success: true }, { status: 200 })
  } catch (error: any) {
    console.error("Get vehicles error:", error)
    return NextResponse.json({ error: error.message, success: false }, { status: 500 })
  }
}

// POST create new vehicle
export async function POST(request: Request) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const body = await request.json()
    const { vin, licensePlate, make, model, year, batteryCapacity, currentCharge, mileage, status, notes } = body

    // Validate required fields
    if (!vin || !licensePlate || !make || !model || !year) {
      return NextResponse.json({ error: "Missing required fields", success: false }, { status: 400 })
    }

    // Check if VIN already exists
    const existingVehicle = await Vehicle.findOne({ vin: vin.toUpperCase() })

    if (existingVehicle) {
      return NextResponse.json({ error: "VIN already exists", success: false }, { status: 400 })
    }

    // Create vehicle
    const vehicle = await Vehicle.create({
      vin: vin.toUpperCase(),
      licensePlate: licensePlate.toUpperCase(),
      make,
      model,
      year,
      batteryCapacity: batteryCapacity || 100,
      currentCharge: currentCharge || 80,
      mileage: mileage || 0,
      status: status || "active",
      notes,
      userId: session.user.id,
    })

    return NextResponse.json({ vehicle, success: true }, { status: 201 })
  } catch (error: any) {
    console.error("Create vehicle error:", error)
    return NextResponse.json({ error: error.message, success: false }, { status: 500 })
  }
}
