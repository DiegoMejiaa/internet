import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { hashPassword } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, phone, address } = await request.json()

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Email, contraseña y nombre son requeridos" }, { status: 400 })
    }

    // Verificar si el usuario ya existe
    const existingUsers = await sql`
      SELECT id FROM users WHERE email = ${email}
    `

    if (existingUsers.length > 0) {
      return NextResponse.json({ error: "El usuario ya existe" }, { status: 400 })
    }

    const hashedPassword = await hashPassword(password)

    await sql`
      INSERT INTO users (email, password, name, phone, address, role)
      VALUES (${email}, ${hashedPassword}, ${name}, ${phone || null}, ${address || null}, 'client')
    `

    return NextResponse.json({ message: "Usuario registrado exitosamente" })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
