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

    const clients = await sql`
      SELECT id, email, name, phone, address, cedula, city, references, created_at
      FROM users 
      WHERE role = 'client'
      ORDER BY created_at DESC
    `

    return NextResponse.json(clients)
  } catch (error) {
    console.error("Clients fetch error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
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

    const { id, name, email, phone, address, cedula, city, references } = await request.json()

    await sql`
      UPDATE users 
      SET name = ${name}, email = ${email}, phone = ${phone}, address = ${address},
          cedula = ${cedula}, city = ${city}, references = ${references}
      WHERE id = ${id} AND role = 'client'
    `

    return NextResponse.json({ message: "Cliente actualizado exitosamente" })
  } catch (error) {
    console.error("Client update error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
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

    const { id } = await request.json()

    // Eliminar suscripciones del cliente primero
    await sql`DELETE FROM subscriptions WHERE user_id = ${id}`

    // Eliminar cliente
    await sql`DELETE FROM users WHERE id = ${id} AND role = 'client'`

    return NextResponse.json({ message: "Cliente eliminado exitosamente" })
  } catch (error) {
    console.error("Client delete error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
