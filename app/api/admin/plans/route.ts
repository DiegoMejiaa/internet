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

    const plans = await sql`
      SELECT * FROM plans ORDER BY price ASC
    `

    return NextResponse.json(plans)
  } catch (error) {
    console.error("Plans fetch error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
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

    const { name, speed, price, description, features } = await request.json()

    await sql`
      INSERT INTO plans (name, speed, price, description, features)
      VALUES (${name}, ${speed}, ${price}, ${description}, ${features})
    `

    return NextResponse.json({ message: "Plan creado exitosamente" })
  } catch (error) {
    console.error("Plan creation error:", error)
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

    const { id, name, speed, price, description, features, is_active } = await request.json()

    await sql`
      UPDATE plans 
      SET name = ${name}, speed = ${speed}, price = ${price}, 
          description = ${description}, features = ${features}, is_active = ${is_active}
      WHERE id = ${id}
    `

    return NextResponse.json({ message: "Plan actualizado exitosamente" })
  } catch (error) {
    console.error("Plan update error:", error)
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

    await sql`DELETE FROM plans WHERE id = ${id}`

    return NextResponse.json({ message: "Plan eliminado exitosamente" })
  } catch (error) {
    console.error("Plan delete error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
