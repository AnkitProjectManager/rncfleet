import { NextResponse } from "next/server"
import type { ServiceRequest } from "@/lib/store"

let requests: ServiceRequest[] = []

export async function GET() {
  try {
    return NextResponse.json({ requests, success: true })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch requests", success: false },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    if (!body.vehicleId || !body.type || !body.description) {
      return NextResponse.json(
        { error: "Missing required fields", success: false },
        { status: 400 }
      )
    }

    const newRequest: ServiceRequest = {
      id: crypto.randomUUID(),
      vehicleId: body.vehicleId,
      type: body.type,
      status: body.status || "pending",
      description: body.description,
      createdAt: new Date().toISOString(),
    }

    requests.push(newRequest)

    return NextResponse.json({ request: newRequest, success: true }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create request", success: false },
      { status: 500 }
    )
  }
}
