"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { AlertTriangle } from "lucide-react"

interface CancelPlanModalProps {
  subscription: any
  onClose: () => void
  onCancel: () => void
}

export default function CancelPlanModal({ subscription, onClose, onCancel }: CancelPlanModalProps) {
  const [loading, setLoading] = useState(false)
  const [reason, setReason] = useState("")
  const [comments, setComments] = useState("")

  const reasons = [
    "Servicio muy lento",
    "Problemas de conexión frecuentes",
    "Precio muy alto",
    "Me mudo de casa",
    "Encontré mejor oferta",
    "Servicio al cliente deficiente",
    "Ya no necesito internet",
    "Otro motivo",
  ]

  const handleCancel = async () => {
    if (!reason) {
      alert("Por favor selecciona un motivo de cancelación")
      return
    }

    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/subscriptions/cancel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subscriptionId: subscription.id,
          reason,
          comments,
        }),
      })

      if (response.ok) {
        alert("Plan cancelado exitosamente. Lamentamos verte partir.")
        onCancel()
        onClose()
      } else {
        alert("Error al cancelar el plan")
      }
    } catch (error) {
      console.error("Cancel error:", error)
      alert("Error al procesar la cancelación")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            <span>Cancelar Plan</span>
          </DialogTitle>
          <DialogDescription>
            Estás a punto de cancelar tu plan <strong>{subscription.plan_name}</strong>. Esta acción no se puede
            deshacer.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">Información importante:</h4>
            <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
              <li>• Tu servicio se mantendrá activo hasta: {new Date(subscription.end_date).toLocaleDateString()}</li>
              <li>• No se realizarán reembolsos por días no utilizados</li>
              <li>• Puedes reactivar tu servicio contactándonos</li>
            </ul>
          </div>

          <div className="grid gap-3">
            <Label>¿Por qué cancelas tu plan? *</Label>
            <RadioGroup value={reason} onValueChange={setReason}>
              {reasons.map((reasonOption) => (
                <div key={reasonOption} className="flex items-center space-x-2">
                  <RadioGroupItem value={reasonOption} id={reasonOption} />
                  <Label htmlFor={reasonOption} className="text-sm">
                    {reasonOption}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="comments">Comentarios adicionales (opcional)</Label>
            <Textarea
              id="comments"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Cuéntanos cómo podemos mejorar nuestro servicio..."
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Mantener Plan
          </Button>
          <Button
            variant="destructive"
            onClick={handleCancel}
            disabled={loading || !reason}
            className="bg-red-600 hover:bg-red-700"
          >
            {loading ? "Cancelando..." : "Confirmar Cancelación"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
