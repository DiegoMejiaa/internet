import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getUserFromToken } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Token no proporcionado" }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const user = await getUserFromToken(token)

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Acceso denegado" }, { status: 403 })
    }

    // Total de clientes
    const totalClientsResult = await sql`
      SELECT COUNT(*) as count FROM users WHERE role = 'client'
    `
    const totalClients = Number.parseInt(totalClientsResult[0].count)

    // Suscripciones activas
    const activeSubscriptionsResult = await sql`
      SELECT COUNT(*) as count FROM subscriptions WHERE status = 'active'
    `
    const activeSubscriptions = Number.parseInt(activeSubscriptionsResult[0].count)

    // Ingresos mensuales
    const monthlyRevenueResult = await sql`
      SELECT SUM(monthly_payment) as revenue 
      FROM subscriptions 
      WHERE status = 'active'
    `
    const monthlyRevenue = Number.parseFloat(monthlyRevenueResult[0].revenue || "0")

    // Plan más popular
    const popularPlanResult = await sql`
      SELECT p.name, COUNT(s.id) as count
      FROM subscriptions s
      JOIN plans p ON s.plan_id = p.id
      WHERE s.status = 'active'
      GROUP BY p.id, p.name
      ORDER BY count DESC
      LIMIT 1
    `
    const popularPlan = popularPlanResult[0]?.name || "N/A"

    return NextResponse.json({
      totalClients,
      activeSubscriptions,
      monthlyRevenue,
      popularPlan,
    })
  } catch (error) {
    console.error("Stats fetch error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
