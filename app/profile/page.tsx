"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import type { Subscription } from "@/lib/db"
import Navbar from "@/components/Navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { User, Wifi, Calendar, Mail, CreditCard, Check } from "lucide-react"

export default function ProfilePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
  })

  useEffect(() => {
    if (!loading && !user) {
      router.push("/")
      return
    }

    if (user) {
      setFormData({
        name: user.name || "",
        phone: user.phone || "",
        address: user.address || "",
      })
      fetchSubscriptions()
    }
  }, [user, loading, router])

  const fetchSubscriptions = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/subscriptions", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const subscriptionsData = await response.json()
        setSubscriptions(subscriptionsData)
      }
    } catch (error) {
      console.error("Error fetching subscriptions:", error)
    }
  }

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        alert("Perfil actualizado exitosamente")
        setIsEditing(false)
        // Actualizar el contexto de usuario si es necesario
        window.location.reload()
      } else {
        alert("Error al actualizar perfil")
      }
    } catch (error) {
      console.error("Update error:", error)
      alert("Error al actualizar perfil")
    }
  }

  const getStatusBadge = (status: string, endDate: string) => {
    const today = new Date()
    const end = new Date(endDate)
    const daysUntilExpiry = Math.ceil((end.getTime() - today.getTime()) / (1000 * 3600 * 24))

    if (status === "active" && daysUntilExpiry > 7) {
      return <Badge className="bg-green-500">Activo</Badge>
    } else if (status === "active" && daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
      return <Badge className="bg-yellow-500">Por Vencer ({daysUntilExpiry} días)</Badge>
    } else if (status === "active" && daysUntilExpiry <= 0) {
      return <Badge variant="destructive">Vencido</Badge>
    } else {
      return <Badge variant="secondary">Inactivo</Badge>
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mi Perfil</h1>
          <p className="text-gray-600">Gestiona tu información personal y suscripciones</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Información Personal */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center space-x-2">
                  <User className="h-5 w-5 text-blue-600" />
                  <CardTitle>Información Personal</CardTitle>
                </div>
                <Button variant="outline" onClick={() => (isEditing ? handleSave() : setIsEditing(true))}>
                  {isEditing ? "Guardar" : "Editar"}
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre completo</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={user.email} disabled />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Dirección</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                    disabled={!isEditing}
                    rows={3}
                  />
                </div>

                {isEditing && (
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setIsEditing(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleSave}>Guardar Cambios</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Información de Cuenta */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  <span>Información de Cuenta</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">Email:</span>
                  <span className="text-sm font-medium">{user.email}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">Tipo:</span>
                  <Badge variant="outline">{user.role === "admin" ? "Administrador" : "Cliente"}</Badge>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">Miembro desde:</span>
                  <span className="text-sm font-medium">{new Date(user.created_at).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Suscripciones */}
        {user.role === "client" && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Wifi className="h-5 w-5 text-blue-600" />
                <span>Mis Suscripciones</span>
              </CardTitle>
              <CardDescription>Historial de planes contratados</CardDescription>
            </CardHeader>
            <CardContent>
              {subscriptions.length === 0 ? (
                <div className="text-center py-8">
                  <Wifi className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No tienes suscripciones activas</p>
                  <Button className="mt-4" onClick={() => router.push("/")}>
                    Ver Planes Disponibles
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {subscriptions.map((subscription) => (
                    <div key={subscription.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-lg">{subscription.plan_name}</h3>
                          <p className="text-gray-600">{subscription.plan_speed}</p>
                        </div>
                        {getStatusBadge(subscription.status, subscription.end_date)}
                      </div>

                      <Separator className="my-3" />

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Pago mensual:</span>
                          <p className="font-semibold">L. {Number(subscription.monthly_payment).toFixed(2)}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Inicio:</span>
                          <p className="font-semibold">{new Date(subscription.start_date).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">Vencimiento:</span>
                          <p className="font-semibold">{new Date(subscription.end_date).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {subscription.plan_features && (
                        <div className="mt-3">
                          <span className="text-gray-600 text-sm">Características:</span>
                          <ul className="mt-1 space-y-1">
                            {subscription.plan_features.map((feature: string, index: number) => (
                              <li key={index} className="text-sm flex items-center">
                                <Check className="h-3 w-3 text-green-500 mr-2" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
