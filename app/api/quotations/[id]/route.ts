import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import Quotation from "@/models/Quotation"
import { auth } from "@/auth"

type PopulatedReference =
  | { _id?: string | { toString(): string } }
  | { toString(): string }
  | string
  | null
  | undefined

interface PopulatedQuotation {
  _id: string
  userId?: PopulatedReference | string | null
  vehicles?: Array<PopulatedReference | string>
  approvedBy?: PopulatedReference | string | null
  status: "draft" | "pending" | "approved" | "rejected"
}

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

// GET single quotation
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

  const { id } = await context.params

  const quotation = (await Quotation.findById(id)
      .populate("userId", "name email")
      .populate("vehicles", "vin licensePlate make model year")
      .populate("approvedBy", "name email")
      .lean()) as PopulatedQuotation | null

    if (!quotation) {
      return NextResponse.json({ error: "Quotation not found" }, { status: 404 })
    }

    // Non-admin can only view their own quotations
    const ownerId = resolveId(quotation.userId)
    if (session.user.role !== "admin" && ownerId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    return NextResponse.json({ quotation, success: true }, { status: 200 })
  } catch (error: any) {
    console.error("Get quotation error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// PATCH update quotation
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
    const { status, vehicles, services, totalAmount, validUntil, notes } = body

  const { id } = await context.params

  const quotation = await Quotation.findById(id)

    if (!quotation) {
      return NextResponse.json({ error: "Quotation not found" }, { status: 404 })
    }

    // Check permissions
  const ownerId = resolveId(quotation.userId)
  const isOwner = ownerId === session.user.id
    const isAdmin = session.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Update fields
    if (vehicles) quotation.vehicles = vehicles
    if (services) quotation.services = services
    if (totalAmount) quotation.totalAmount = totalAmount
    if (validUntil) quotation.validUntil = validUntil
    if (notes !== undefined) quotation.notes = notes

    // Handle status changes
    if (status && status !== quotation.status) {
      quotation.status = status

      // Only admins can approve/reject
      if ((status === "approved" || status === "rejected") && isAdmin) {
        quotation.approvedBy = session.user.id
      }
    }

    await quotation.save()

    const updatedQuotation = await Quotation.findById(quotation._id)
      .populate("userId", "name email")
      .populate("vehicles", "vin licensePlate make model")
      .populate("approvedBy", "name")

    return NextResponse.json({ quotation: updatedQuotation, success: true }, { status: 200 })
  } catch (error: any) {
    console.error("Update quotation error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// DELETE quotation
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await dbConnect()

  const { id } = await context.params

  const quotation = await Quotation.findById(id)

    if (!quotation) {
      return NextResponse.json({ error: "Quotation not found" }, { status: 404 })
    }

    // Only admin or owner can delete
    const isOwner = quotation.userId.toString() === session.user.id
    const isAdmin = session.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

  await Quotation.findByIdAndDelete(id)

    return NextResponse.json({ success: true, message: "Quotation deleted" }, { status: 200 })
  } catch (error: any) {
    console.error("Delete quotation error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
