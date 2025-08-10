import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getUserFromToken } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Token no proporcionado" }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const user = await getUserFromToken(token)

    if (!user) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    const { planId, customerInfo } = await request.json()

    if (!planId) {
      return NextResponse.json({ error: "Plan ID es requerido" }, { status: 400 })
    }

    // Obtener información del plan
    const plans = await sql`
      SELECT * FROM plans WHERE id = ${planId} AND is_active = true
    `

    const plan = plans[0]
    if (!plan) {
      return NextResponse.json({ error: "Plan no encontrado" }, { status: 404 })
    }

    // Actualizar información del usuario si se proporciona
    if (customerInfo) {
      await sql`
        UPDATE users 
        SET phone = ${customerInfo.phone || user.phone}, 
            address = ${customerInfo.address || user.address}
        WHERE id = ${user.id}
      `
    }

    // Crear suscripción
    const startDate = new Date()
    const endDate = new Date()
    endDate.setMonth(endDate.getMonth() + 1)

    await sql`
      INSERT INTO subscriptions (user_id, plan_id, start_date, end_date, monthly_payment)
      VALUES (${user.id}, ${planId}, ${startDate.toISOString().split("T")[0]}, ${endDate.toISOString().split("T")[0]}, ${plan.price})
    `

    return NextResponse.json({ message: "Suscripción creada exitosamente" })
  } catch (error) {
    console.error("Subscription creation error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Token no proporcionado" }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const user = await getUserFromToken(token)

    if (!user) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    if (user.role === "admin") {
      // Admin puede ver todas las suscripciones
      const subscriptions = await sql`
        SELECT s.*, u.name as user_name, u.email as user_email, u.phone as user_phone,
               p.name as plan_name, p.speed as plan_speed
        FROM subscriptions s
        JOIN users u ON s.user_id = u.id
        JOIN plans p ON s.plan_id = p.id
        ORDER BY s.created_at DESC
      `
      return NextResponse.json(subscriptions)
    } else {
      // Cliente solo puede ver sus suscripciones
      const subscriptions = await sql`
        SELECT s.*, p.name as plan_name, p.speed as plan_speed, p.features as plan_features
        FROM subscriptions s
        JOIN plans p ON s.plan_id = p.id
        WHERE s.user_id = ${user.id}
        ORDER BY s.created_at DESC
      `
      return NextResponse.json(subscriptions)
    }
  } catch (error) {
    console.error("Subscriptions fetch error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
