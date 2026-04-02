import { NextResponse } from "next/server"
import { calculateCosts, type Configuration } from "@/lib/cloud-pricing"

export async function POST(request: Request) {
  try {
    const config: Configuration = await request.json()
    const result = calculateCosts(config)
    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Calculate API error:", error)
    return NextResponse.json(
      { error: "Failed to calculate costs" },
      { status: 500 }
    )
  }
}
