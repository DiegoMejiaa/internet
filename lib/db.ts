import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set")
}

const sql = neon(process.env.DATABASE_URL)

export { sql }

export interface User {
  id: number
  email: string
  password: string
  name: string
  phone?: string
  address?: string
  role: "admin" | "client"
  created_at: string
  updated_at: string
}

export interface Plan {
  id: number
  name: string
  speed: string
  price: string | number // Puede ser string o number
  description: string
  features: string[]
  is_active: boolean
  created_at: string
}

export interface Subscription {
  id: number
  user_id: number
  plan_id: number
  start_date: string
  end_date: string
  status: "active" | "inactive" | "expired"
  monthly_payment: number
  created_at: string
  user?: User
  plan?: Plan
}
