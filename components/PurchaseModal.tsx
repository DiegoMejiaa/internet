"use client"

import { useState } from "react"
import type { Plan } from "@/lib/db"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface PurchaseModalProps {
  plan: Plan
  onClose: () => void
}

export default function PurchaseModal({ plan, onClose }: PurchaseModalProps) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [customerInfo, setCustomerInfo] = useState({
    fullName: user?.name || "",
    cedula: "",
    phone: user?.phone || "",
    email: user?.email || "",
    city: "",
    address: user?.address || "",
    references: "",
    installationType: "",
    preferredDate: "",
    notes: "",
  })

  const handlePurchase = async () => {
    // Validar campos requeridos
    if (!customerInfo.fullName || !customerInfo.cedula || !customerInfo.phone || !customerInfo.address) {
      alert("Por favor completa todos los campos requeridos")
      return
    }

    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/subscriptions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          planId: plan.id,
          customerInfo,
        }),
      })

      if (response.ok) {
        alert("¡Plan contratado exitosamente! Nos pondremos en contacto contigo para coordinar la instalación.")
        onClose()
        window.location.reload()
      } else {
        alert("Error al contratar el plan")
      }
    } catch (error) {
      console.error("Purchase error:", error)
      alert("Error al procesar la compra")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Contratar {plan.name}</DialogTitle>
          <DialogDescription>
            Completa tu información para contratar el plan de {plan.speed} por L. {Number(plan.price).toFixed(2)}/mes
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="fullName">Nombre completo *</Label>
              <Input
                id="fullName"
                value={customerInfo.fullName}
                onChange={(e) => setCustomerInfo((prev) => ({ ...prev, fullName: e.target.value }))}
                placeholder="Juan Carlos Pérez"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="cedula">Cédula de identidad *</Label>
              <Input
                id="cedula"
                value={customerInfo.cedula}
                onChange={(e) => setCustomerInfo((prev) => ({ ...prev, cedula: e.target.value }))}
                placeholder="0801-1990-12345"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="phone">Teléfono *</Label>
              <Input
                id="phone"
                value={customerInfo.phone}
                onChange={(e) => setCustomerInfo((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="+504 9876-5432"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={customerInfo.email}
                onChange={(e) => setCustomerInfo((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="juan@email.com"
                disabled
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="city">Ciudad *</Label>
              <Select onValueChange={(value) => setCustomerInfo((prev) => ({ ...prev, city: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona tu ciudad" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tegucigalpa">Tegucigalpa</SelectItem>
                  <SelectItem value="san-pedro-sula">San Pedro Sula</SelectItem>
                  <SelectItem value="la-ceiba">La Ceiba</SelectItem>
                  <SelectItem value="choluteca">Choluteca</SelectItem>
                  <SelectItem value="comayagua">Comayagua</SelectItem>
                  <SelectItem value="puerto-cortes">Puerto Cortés</SelectItem>
                  <SelectItem value="danli">Danlí</SelectItem>
                  <SelectItem value="siguatepeque">Siguatepeque</SelectItem>
                  <SelectItem value="juticalpa">Juticalpa</SelectItem>
                  <SelectItem value="otra">Otra</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="installationType">Tipo de instalación</Label>
              <Select onValueChange={(value) => setCustomerInfo((prev) => ({ ...prev, installationType: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona el tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="residencial">Residencial</SelectItem>
                  <SelectItem value="comercial">Comercial</SelectItem>
                  <SelectItem value="empresarial">Empresarial</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="address">Dirección completa de instalación *</Label>
            <Textarea
              id="address"
              value={customerInfo.address}
              onChange={(e) => setCustomerInfo((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="Colonia Palmira, Bloque M, Casa #25, Tegucigalpa"
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="references">Referencias de ubicación</Label>
            <Textarea
              id="references"
              value={customerInfo.references}
              onChange={(e) => setCustomerInfo((prev) => ({ ...prev, references: e.target.value }))}
              placeholder="Frente al supermercado La Colonia, casa de portón azul"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="preferredDate">Fecha preferida de instalación</Label>
            <Input
              id="preferredDate"
              type="date"
              value={customerInfo.preferredDate}
              onChange={(e) => setCustomerInfo((prev) => ({ ...prev, preferredDate: e.target.value }))}
              min={new Date().toISOString().split("T")[0]}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">Notas adicionales</Label>
            <Textarea
              id="notes"
              value={customerInfo.notes}
              onChange={(e) => setCustomerInfo((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Horario preferido, instrucciones especiales, etc."
            />
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">Información importante:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• La instalación es gratuita</li>
              <li>• Nos contactaremos contigo en 24-48 horas</li>
              <li>• El técnico llevará todo el equipo necesario</li>
              <li>• El primer pago se realiza después de la instalación</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handlePurchase} disabled={loading}>
            {loading ? "Procesando..." : "Contratar Plan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
