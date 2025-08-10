"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import type { Subscription, Plan } from "@/lib/db"
import Navbar from "@/components/Navbar"
import EditClientModal from "@/components/EditClientModal"
import EditPlanModal from "@/components/EditPlanModal"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, DollarSign, Wifi, TrendingUp, Plus, Edit } from "lucide-react"

interface Stats {
  totalClients: number
  activeSubscriptions: number
  monthlyRevenue: number
  popularPlan: string
}

interface Client {
  id: number
  email: string
  name: string
  phone?: string
  address?: string
  cedula?: string
  city?: string
  references?: string
  created_at: string
}

export default function AdminPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [editingPlan, setPlan] = useState<Plan | null>(null)
  const [showCreatePlan, setShowCreatePlan] = useState(false)

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.push("/")
      return
    }

    if (user && user.role === "admin") {
      fetchStats()
      fetchSubscriptions()
      fetchClients()
      fetchPlans()
    }
  }, [user, loading, router])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/admin/stats", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const statsData = await response.json()
        setStats(statsData)
      }
    } catch (error) {
      console.error("Error fetching stats:", error)
    }
  }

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

  const fetchClients = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/admin/clients", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const clientsData = await response.json()
        setClients(clientsData)
      }
    } catch (error) {
      console.error("Error fetching clients:", error)
    }
  }

  const fetchPlans = async () => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/admin/plans", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const plansData = await response.json()
        setPlans(plansData)
      }
    } catch (error) {
      console.error("Error fetching plans:", error)
    }
  }

  const getStatusBadge = (status: string, endDate: string) => {
    const today = new Date()
    const end = new Date(endDate)
    const daysUntilExpiry = Math.ceil((end.getTime() - today.getTime()) / (1000 * 3600 * 24))

    if (status === "active" && daysUntilExpiry > 7) {
      return <Badge className="bg-green-500">Activo</Badge>
    } else if (status === "active" && daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
      return <Badge className="bg-yellow-500">Por Vencer</Badge>
    } else if (status === "active" && daysUntilExpiry <= 0) {
      return <Badge variant="destructive">Vencido</Badge>
    } else {
      return <Badge variant="secondary">Inactivo</Badge>
    }
  }

  const handleRefresh = () => {
    fetchStats()
    fetchSubscriptions()
    fetchClients()
    fetchPlans()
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

  if (!user || user.role !== "admin") {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Panel de Administración</h1>
          <p className="text-gray-600">Gestiona tu empresa de internet</p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Clientes</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalClients}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Suscripciones Activas</CardTitle>
                <Wifi className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeSubscriptions}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ingresos Mensuales</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">L. {stats.monthlyRevenue.toFixed(2)}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Plan Más Popular</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.popularPlan}</div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="subscriptions" className="space-y-4">
          <TabsList>
            <TabsTrigger value="subscriptions">Suscripciones</TabsTrigger>
            <TabsTrigger value="clients">Clientes</TabsTrigger>
            <TabsTrigger value="plans">Planes</TabsTrigger>
          </TabsList>

          <TabsContent value="subscriptions">
            <Card>
              <CardHeader>
                <CardTitle>Gestión de Suscripciones</CardTitle>
                <CardDescription>Administra las suscripciones activas</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Velocidad</TableHead>
                      <TableHead>Pago Mensual</TableHead>
                      <TableHead>Vencimiento</TableHead>
                      <TableHead>Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subscriptions.map((subscription) => (
                      <TableRow key={subscription.id}>
                        <TableCell className="font-medium">{subscription.user_name}</TableCell>
                        <TableCell>{subscription.user_email}</TableCell>
                        <TableCell>{subscription.plan_name}</TableCell>
                        <TableCell>{subscription.plan_speed}</TableCell>
                        <TableCell>L. {Number(subscription.monthly_payment).toFixed(2)}</TableCell>
                        <TableCell>{new Date(subscription.end_date).toLocaleDateString()}</TableCell>
                        <TableCell>{getStatusBadge(subscription.status, subscription.end_date)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="clients">
            <Card>
              <CardHeader>
                <CardTitle>Gestión de Clientes</CardTitle>
                <CardDescription>Administra la información de tus clientes</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Teléfono</TableHead>
                      <TableHead>Ciudad</TableHead>
                      <TableHead>Fecha Registro</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {clients.map((client) => (
                      <TableRow key={client.id}>
                        <TableCell className="font-medium">{client.name}</TableCell>
                        <TableCell>{client.email}</TableCell>
                        <TableCell>{client.phone || "N/A"}</TableCell>
                        <TableCell>{client.city || "N/A"}</TableCell>
                        <TableCell>{new Date(client.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm" onClick={() => setEditingClient(client)} className="mr-2">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="plans">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Gestión de Planes</CardTitle>
                  <CardDescription>Administra los planes de internet disponibles</CardDescription>
                </div>
                <Button onClick={() => setShowCreatePlan(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Plan
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Velocidad</TableHead>
                      <TableHead>Precio</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {plans.map((plan) => (
                      <TableRow key={plan.id}>
                        <TableCell className="font-medium">{plan.name}</TableCell>
                        <TableCell>{plan.speed}</TableCell>
                        <TableCell>L. {Number(plan.price).toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={plan.is_active ? "default" : "secondary"}>
                            {plan.is_active ? "Activo" : "Inactivo"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm" onClick={() => setPlan(plan)} className="mr-2">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Modals */}
      {editingClient && (
        <EditClientModal client={editingClient} onClose={() => setEditingClient(null)} onSave={handleRefresh} />
      )}

      {editingPlan && <EditPlanModal plan={editingPlan} onClose={() => setPlan(null)} onSave={handleRefresh} />}

      {showCreatePlan && <EditPlanModal onClose={() => setShowCreatePlan(false)} onSave={handleRefresh} />}
    </div>
  )
}
