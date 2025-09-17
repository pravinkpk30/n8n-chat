import { type NextRequest, NextResponse } from "next/server"
import { v4 as uuidv4 } from "uuid"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Add sessionId to the request body if not already present
    const requestBody = {
      ...body,
      sessionId: body.sessionId || uuidv4()
    }

    console.log("[v0] Proxying request to n8n webhook:", {
      url: "http://localhost:5678/webhook/c308dec7-655c-4b79-832e-991bd8ea891f/chat",
      payload: requestBody,
    })

    const response = await fetch("http://localhost:5678/webhook/c308dec7-655c-4b79-832e-991bd8ea891f/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    })

    console.log("[v0] n8n webhook response status:", response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.log("[v0] n8n webhook error:", errorText)
      return NextResponse.json(
        { error: `n8n webhook error: ${response.status} - ${errorText}` },
        { status: response.status },
      )
    }

    const data = await response.json()
    console.log("[v0] n8n webhook response data:", data)

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Proxy error:", error)
    return NextResponse.json(
      { error: `Proxy error: ${error instanceof Error ? error.message : "Unknown error"}` },
      { status: 500 },
    )
  }
}
