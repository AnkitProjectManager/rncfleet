import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import type { AdminUser } from "@/lib/store"

const admins: AdminUser[] = []

const getParams = async (params: Promise<{ id: string }>) => params.then((value) => value)

const handleError = (error: unknown, message: string) => {
  const details = error instanceof Error ? error.message : message
  return NextResponse.json({ error: details, success: false }, { status: 500 })
}

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await getParams(context.params)
    const admin = admins.find((a) => a.id === id)

    if (!admin) {
      return NextResponse.json(
        { error: "Admin not found", success: false },
        { status: 404 },
      )
    }

    return NextResponse.json({ admin, success: true })
  } catch (error) {
    return handleError(error, "Failed to fetch admin")
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await getParams(context.params)
    const body = (await request.json()) as Partial<AdminUser>
    const index = admins.findIndex((a) => a.id === id)

    if (index === -1) {
      return NextResponse.json(
        { error: "Admin not found", success: false },
        { status: 404 },
      )
    }

    admins[index] = { ...admins[index], ...body }

    return NextResponse.json({ admin: admins[index], success: true })
  } catch (error) {
    return handleError(error, "Failed to update admin")
  }
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await getParams(context.params)
    const index = admins.findIndex((a) => a.id === id)

    if (index === -1) {
      return NextResponse.json(
        { error: "Admin not found", success: false },
        { status: 404 },
      )
    }

    admins.splice(index, 1)

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleError(error, "Failed to delete admin")
  }
}
