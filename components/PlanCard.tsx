"use client"

import { useState } from "react"
import type { Plan } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Wifi, X } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import PurchaseModal from "./PurchaseModal"
import CancelPlanModal from "./CancelPlanModal"

interface PlanCardProps {
  plan: Plan
  userSubscription?: any
}

export default function PlanCard({ plan, userSubscription }: PlanCardProps) {
  const { user } = useAuth()
  const [showPurchaseModal, setShowPurchaseModal] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)

  const handlePurchase = () => {
    if (!user) {
      alert("Debes iniciar sesión para comprar un plan")
      return
    }
    setShowPurchaseModal(true)
  }

  const handleCancel = () => {
    setShowCancelModal(true)
  }

  const hasActivePlan = userSubscription && userSubscription.plan_id === plan.id && userSubscription.status === "active"

  const getButtonText = () => {
    if (user?.role === "admin") return "Vista Admin"
    if (hasActivePlan) return "Plan Actual"
    return "Contratar Plan"
  }

  const isPopularPlan = plan.name.includes("Estándar") || plan.name.includes("Premium")

  return (
    <>
      <Card className="relative overflow-hidden card-hover h-full flex flex-col bg-white dark:bg-gray-800 shadow-lg">
        {/* Badge de plan popular */}
        {isPopularPlan && (
          <div className="absolute top-4 right-4 z-10">
            <Badge className="bg-black text-white dark:bg-white dark:text-black border-0">Popular</Badge>
          </div>
        )}

        {/* Borde superior */}
        <div className="h-1 bg-black dark:bg-white"></div>

        <CardHeader className="text-center flex-shrink-0 relative">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-black dark:bg-white shadow-lg">
            <Wifi className="h-8 w-8 text-white dark:text-black" />
          </div>
          <CardTitle className="text-xl min-h-[2rem] flex items-center justify-center text-black dark:text-white">
            {plan.name}
          </CardTitle>
          <CardDescription className="min-h-[3rem] flex items-center justify-center text-center text-gray-600 dark:text-gray-400">
            {plan.description}
          </CardDescription>
          <div className="mt-4">
            <span className="text-3xl font-bold text-black dark:text-white">L. {Number(plan.price).toFixed(2)}</span>
            <span className="text-gray-600 dark:text-gray-400">/mes</span>
          </div>
          <Badge variant="secondary" className="mt-2 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
            {plan.speed}
          </Badge>
          {hasActivePlan && <Badge className="mt-2 bg-green-600 text-white border-0">✓ Plan Activo</Badge>}
        </CardHeader>

        <CardContent className="flex-grow">
          <ul className="space-y-3">
            {plan.features.map((feature, index) => (
              <li key={index} className="flex items-start">
                <div className="mr-3 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black dark:bg-white">
                  <Check className="h-3 w-3 text-white dark:text-black" />
                </div>
                <span className="text-sm text-gray-700 dark:text-gray-300">{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>

        <CardFooter className="flex-shrink-0 pt-4 space-y-2">
          <Button
            className={`w-full font-semibold transition-colors ${
              hasActivePlan
                ? "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                : "bg-black hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-200 text-white dark:text-black"
            }`}
            onClick={handlePurchase}
            disabled={user?.role === "admin" || hasActivePlan}
            variant={hasActivePlan ? "secondary" : "default"}
          >
            {getButtonText()}
          </Button>

          {hasActivePlan && (
            <Button
              variant="outline"
              className="w-full text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/20 bg-transparent"
              onClick={handleCancel}
            >
              <X className="h-4 w-4 mr-2" />
              Cancelar Plan
            </Button>
          )}
        </CardFooter>
      </Card>

      {showPurchaseModal && <PurchaseModal plan={plan} onClose={() => setShowPurchaseModal(false)} />}
      {showCancelModal && userSubscription && (
        <CancelPlanModal
          subscription={userSubscription}
          onClose={() => setShowCancelModal(false)}
          onCancel={() => window.location.reload()}
        />
      )}
    </>
  )
}
