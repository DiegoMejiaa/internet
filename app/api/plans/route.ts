import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  try {
    const plans = await sql`
      SELECT * FROM plans WHERE is_active = true ORDER BY price ASC
    `

    return NextResponse.json(plans)
  } catch (error) {
    console.error("Plans fetch error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
