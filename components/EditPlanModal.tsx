"use client"

import { useState } from "react"
import type { Plan } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface EditPlanModalProps {
  plan?: Plan
  onClose: () => void
  onSave: () => void
}

export default function EditPlanModal({ plan, onClose, onSave }: EditPlanModalProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: plan?.name || "",
    speed: plan?.speed || "",
    price: plan?.price ? Number(plan.price) : 0,
    description: plan?.description || "",
    features: plan?.features ? plan.features.join("\n") : "",
    is_active: plan?.is_active ?? true,
  })

  const isEditing = !!plan

  const handleSave = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const featuresArray = formData.features.split("\n").filter((f) => f.trim() !== "")

      const response = await fetch("/api/admin/plans", {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...(isEditing && { id: plan.id }),
          name: formData.name,
          speed: formData.speed,
          price: formData.price,
          description: formData.description,
          features: featuresArray,
          is_active: formData.is_active,
        }),
      })

      if (response.ok) {
        alert(`Plan ${isEditing ? "actualizado" : "creado"} exitosamente`)
        onSave()
        onClose()
      } else {
        alert(`Error al ${isEditing ? "actualizar" : "crear"} plan`)
      }
    } catch (error) {
      console.error("Save error:", error)
      alert(`Error al ${isEditing ? "actualizar" : "crear"} plan`)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("¿Estás seguro de que quieres eliminar este plan? Esta acción no se puede deshacer.")) {
      return
    }

    setLoading(true)
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/admin/plans", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: plan?.id }),
      })

      if (response.ok) {
        alert("Plan eliminado exitosamente")
        onSave()
        onClose()
      } else {
        alert("Error al eliminar plan")
      }
    } catch (error) {
      console.error("Delete error:", error)
      alert("Error al eliminar plan")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Plan" : "Crear Nuevo Plan"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Modifica la información del plan" : "Crea un nuevo plan de internet"}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nombre del plan</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Plan Básico"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="speed">Velocidad</Label>
              <Input
                id="speed"
                value={formData.speed}
                onChange={(e) => setFormData((prev) => ({ ...prev, speed: e.target.value }))}
                placeholder="10 Mbps"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="price">Precio (L.)</Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData((prev) => ({ ...prev, price: Number(e.target.value) }))}
                placeholder="299.00"
              />
            </div>
            <div className="flex items-center space-x-2 mt-6">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, is_active: checked }))}
              />
              <Label htmlFor="is_active">Plan activo</Label>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Perfecto para uso básico de internet"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="features">Características (una por línea)</Label>
            <Textarea
              id="features"
              value={formData.features}
              onChange={(e) => setFormData((prev) => ({ ...prev, features: e.target.value }))}
              placeholder="10 Mbps de velocidad&#10;Instalación gratuita&#10;Soporte 24/7"
              rows={4}
            />
          </div>
        </div>

        <DialogFooter className="flex justify-between">
          {isEditing && (
            <Button variant="destructive" onClick={handleDelete} disabled={loading}>
              Eliminar Plan
            </Button>
          )}
          <div className="flex gap-2 ml-auto">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? "Guardando..." : isEditing ? "Guardar Cambios" : "Crear Plan"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
