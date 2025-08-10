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

    const { subscriptionId, reason, comments } = await request.json()

    if (!subscriptionId || !reason) {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 })
    }

    // Verificar que la suscripción pertenece al usuario (si no es admin)
    if (user.role !== "admin") {
      const subscriptions = await sql`
        SELECT id FROM subscriptions WHERE id = ${subscriptionId} AND user_id = ${user.id}
      `

      if (subscriptions.length === 0) {
        return NextResponse.json({ error: "Suscripción no encontrada" }, { status: 404 })
      }
    }

    // Actualizar el estado de la suscripción
    await sql`
      UPDATE subscriptions 
      SET status = 'cancelled'
      WHERE id = ${subscriptionId}
    `

    // Registrar el motivo de cancelación (opcional: crear tabla de cancelaciones)
    await sql`
      INSERT INTO subscription_cancellations (subscription_id, user_id, reason, comments, cancelled_at)
      VALUES (${subscriptionId}, ${user.id}, ${reason}, ${comments}, CURRENT_TIMESTAMP)
      ON CONFLICT DO NOTHING
    `

    return NextResponse.json({ message: "Suscripción cancelada exitosamente" })
  } catch (error) {
    console.error("Subscription cancellation error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
