import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import type { ServiceRequest } from "@/lib/store"

let requests: ServiceRequest[] = []

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json()
    const { id } = await context.params
    const index = requests.findIndex((r) => r.id === id)
    
    if (index === -1) {
      return NextResponse.json(
        { error: "Request not found", success: false },
        { status: 404 }
      )
    }

    requests[index] = { ...requests[index], ...body }

    return NextResponse.json({ request: requests[index], success: true })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update request", success: false },
      { status: 500 }
    )
  }
}
