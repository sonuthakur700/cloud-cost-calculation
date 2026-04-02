import { NextResponse } from "next/server"
import { compareProviders } from "@/lib/cloud-pricing"

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    
    const computeSize = searchParams.get("compute_size") || "medium"
    const computeInstances = parseInt(searchParams.get("compute_instances") || "1", 10)
    const storageTier = searchParams.get("storage_tier") || "standard"
    const storageGb = parseInt(searchParams.get("storage_gb") || "100", 10)
    const dbSize = searchParams.get("db_size") || "medium"
    const dbInstances = parseInt(searchParams.get("db_instances") || "1", 10)

    const result = compareProviders(
      computeSize,
      computeInstances,
      storageTier,
      storageGb,
      dbSize,
      dbInstances
    )

    return NextResponse.json(result)
  } catch (error) {
    console.error("[v0] Compare API error:", error)
    return NextResponse.json(
      { error: "Failed to compare providers" },
      { status: 500 }
    )
  }
}
