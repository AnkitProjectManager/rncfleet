import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import Vehicle from "@/models/Vehicle"
import { auth } from "@/auth"

type PopulatedReference =
  | { _id?: string | { toString(): string } }
  | { toString(): string }
  | string
  | null
  | undefined

type SessionLike = {
  user?: {
    id?: string
    role?: string
  }
} | null | undefined

const resolveId = (reference: PopulatedReference): string | undefined => {
  if (!reference) return undefined
  if (typeof reference === "string") return reference
  if (typeof (reference as { _id?: unknown })._id === "string") {
    return (reference as { _id?: string })._id
  }
  const innerId = (reference as { _id?: { toString(): string } })._id
  if (innerId && typeof innerId.toString === "function") {
    return innerId.toString()
  }
  if (typeof (reference as { toString?: () => string }).toString === "function") {
    return (reference as { toString: () => string }).toString()
  }
  return undefined
}

const isOwnerOrAdmin = (session: SessionLike, ownerId?: string) => {
  if (!session?.user) return false
  if (session.user.role === "admin") return true
  return ownerId ? ownerId === session.user.id : false
}

type VehicleUpdatePayload = Partial<{
  vin: string
  licensePlate: string
  make: string
  model: string
  year: number
  batteryCapacity: number
  currentCharge: number
  mileage: number
  status: "active" | "inactive" | "maintenance" | "charging"
  notes: string
}>

const ALLOWED_STATUSES: VehicleUpdatePayload["status"][] = [
  "active",
  "inactive",
  "maintenance",
  "charging",
]

// GET single vehicle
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

    const vehicle = await Vehicle.findById(id).populate("userId", "name email").lean()

    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 })
    }

    const ownerId = resolveId((vehicle as { userId?: PopulatedReference }).userId)

    if (!isOwnerOrAdmin(session, ownerId)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    return NextResponse.json({ vehicle, success: true }, { status: 200 })
  } catch (error: unknown) {
    console.error("Get vehicle error:", error)
    const message = error instanceof Error ? error.message : "Unexpected server error"
    return NextResponse.json({ error: message, success: false }, { status: 500 })
  }
}

// PUT update vehicle
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

    const body = (await request.json()) as VehicleUpdatePayload

  const { id } = await context.params

  const vehicle = await Vehicle.findById(id)

    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found", success: false }, { status: 404 })
    }

    const ownerId = resolveId(vehicle.userId as PopulatedReference)

    if (!isOwnerOrAdmin(session, ownerId)) {
      return NextResponse.json({ error: "Forbidden", success: false }, { status: 403 })
    }

    const updates: VehicleUpdatePayload = {}

    if (body.vin) updates.vin = body.vin.toUpperCase()
    if (body.licensePlate) updates.licensePlate = body.licensePlate.toUpperCase()
    if (body.make) updates.make = body.make
    if (body.model) updates.model = body.model
    if (body.year) updates.year = body.year
    if (typeof body.batteryCapacity === "number") updates.batteryCapacity = body.batteryCapacity
    if (typeof body.currentCharge === "number") updates.currentCharge = body.currentCharge
    if (typeof body.mileage === "number") updates.mileage = body.mileage
    if (body.status && ALLOWED_STATUSES.includes(body.status)) {
      updates.status = body.status
    }
    if (typeof body.notes === "string") updates.notes = body.notes

    Object.assign(vehicle, updates)

    await vehicle.save()

  const updatedVehicle = await Vehicle.findById(vehicle._id).populate("userId", "name email")

    return NextResponse.json({ vehicle: updatedVehicle, success: true }, { status: 200 })
  } catch (error: unknown) {
    console.error("Update vehicle error:", error)
    const message = error instanceof Error ? error.message : "Unexpected server error"
    return NextResponse.json({ error: message, success: false }, { status: 500 })
  }
}

// DELETE vehicle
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

  const vehicle = await Vehicle.findById(id)

    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found", success: false }, { status: 404 })
    }

    const ownerId = resolveId(vehicle.userId as PopulatedReference)

    if (!isOwnerOrAdmin(session, ownerId)) {
      return NextResponse.json({ error: "Forbidden", success: false }, { status: 403 })
    }

  await vehicle.deleteOne()

    return NextResponse.json({ success: true, message: "Vehicle deleted successfully" }, { status: 200 })
  } catch (error: unknown) {
    console.error("Delete vehicle error:", error)
    const message = error instanceof Error ? error.message : "Unexpected server error"
    return NextResponse.json({ error: message, success: false }, { status: 500 })
  }
}
