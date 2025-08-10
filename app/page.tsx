"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import type { Plan, Subscription } from "@/lib/db"
import Navbar from "@/components/Navbar"
import PlanCard from "@/components/PlanCard"
import LoginForm from "@/components/LoginForm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Phone, Clock, Mail, Sparkles } from "lucide-react"

export default function HomePage() {
  const { user, loading } = useAuth()
  const [plans, setPlans] = useState<Plan[]>([])
  const [userSubscriptions, setUserSubscriptions] = useState<Subscription[]>([])

  useEffect(() => {
    if (user) {
      fetchPlans()
      if (user.role === "client") {
        fetchUserSubscriptions()
      }
    }
  }, [user])

  const fetchPlans = async () => {
    try {
      const response = await fetch("/api/plans")
      if (response.ok) {
        const plansData = await response.json()
        setPlans(plansData)
      }
    } catch (error) {
      console.error("Error fetching plans:", error)
    }
  }

  const fetchUserSubscriptions = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/subscriptions", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const subscriptionsData = await response.json()
        setUserSubscriptions(subscriptionsData)
      }
    } catch (error) {
      console.error("Error fetching user subscriptions:", error)
    }
  }

  const getUserSubscriptionForPlan = (planId: number) => {
    return userSubscriptions.find((sub) => sub.plan_id === planId && sub.status === "active")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-black dark:border-white mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Cargando...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <LoginForm />
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center space-x-2 bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Sparkles className="h-4 w-4" />
            <span>Conectividad de última generación</span>
          </div>
          <h1 className="text-5xl font-bold text-black dark:text-white mb-6">Bienvenido a InternetHN</h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Tu proveedor de internet confiable en Honduras. Conectividad de alta velocidad para tu hogar y empresa con
            la mejor tecnología del mercado.
          </p>
        </div>

        {/* Plans Section */}
        <section className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-black dark:text-white mb-4">Nuestros Planes de Internet</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">Elige el plan perfecto para tus necesidades</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {plans.map((plan, index) => (
              <div key={plan.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <PlanCard plan={plan} userSubscription={getUserSubscriptionForPlan(plan.id)} />
              </div>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        {user.role === "client" && (
          <section className="mb-16">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-black dark:text-white mb-4">Contáctanos</h2>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Estamos aquí para ayudarte las 24 horas del día
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="card-hover bg-white dark:bg-gray-800 shadow-lg">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-black dark:bg-white">
                    <MapPin className="h-6 w-6 text-white dark:text-black" />
                  </div>
                  <CardTitle className="text-lg text-black dark:text-white">Dirección</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-gray-600 dark:text-gray-400">
                    Colonia Palmira, Avenida República de Chile
                    <br />
                    Tegucigalpa, Honduras
                  </p>
                </CardContent>
              </Card>

              <Card className="card-hover bg-white dark:bg-gray-800 shadow-lg">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-600 dark:bg-gray-400">
                    <Phone className="h-6 w-6 text-white dark:text-black" />
                  </div>
                  <CardTitle className="text-lg text-black dark:text-white">Teléfono</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-gray-600 dark:text-gray-400">
                    +504 2234-5678
                    <br />
                    +504 9876-5432
                  </p>
                </CardContent>
              </Card>

              <Card className="card-hover bg-white dark:bg-gray-800 shadow-lg">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-black dark:bg-white">
                    <Mail className="h-6 w-6 text-white dark:text-black" />
                  </div>
                  <CardTitle className="text-lg text-black dark:text-white">WhatsApp</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-gray-600 dark:text-gray-400">
                    +504 9876-5432
                    <br />
                    Soporte 24/7
                  </p>
                </CardContent>
              </Card>

              <Card className="card-hover bg-white dark:bg-gray-800 shadow-lg">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-600 dark:bg-gray-400">
                    <Clock className="h-6 w-6 text-white dark:text-black" />
                  </div>
                  <CardTitle className="text-lg text-black dark:text-white">Horarios</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-gray-600 dark:text-gray-400">
                    Lun - Vie: 8:00 AM - 6:00 PM
                    <br />
                    Sáb: 8:00 AM - 2:00 PM
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
