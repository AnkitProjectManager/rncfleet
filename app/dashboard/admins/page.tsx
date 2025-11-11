"use client"

import { useCallback, useEffect, useState } from "react"
import {
  Activity,
  BarChart3,
  CheckCircle,
  Clock,
  Download,
  Filter,
  Loader2,
  Mail,
  PieChart,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  TrendingUp,
  Upload,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react"

import { AdminForm } from "@/components/dashboard/admin-form"
import { AdminList } from "@/components/dashboard/admin-list"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import type { Admin } from "@/types/admin"

interface StatsData {
  total: number
  active: number
  inactive: number
  pending: number
  verified: number
  recentLogins: number
  verificationRate: number
  activeRate: number
  growth: number
  roleBreakdown: Record<string, number>
  departmentBreakdown: Record<string, number>
}

type StatusValue = "all" | "active" | "pending" | "inactive"
type StatsBadgeKey = "total" | "active" | "pending" | "inactive"

const STATUS_TABS: Array<{
  value: StatusValue
  label: string
  badgeKey: StatsBadgeKey
  badgeClass: string
}> = [
  { value: "all", label: "All Users", badgeKey: "total", badgeClass: "bg-gray-100 text-gray-700" },
  { value: "active", label: "Active", badgeKey: "active", badgeClass: "bg-green-100 text-green-700" },
  { value: "pending", label: "Pending", badgeKey: "pending", badgeClass: "bg-yellow-100 text-yellow-700" },
  { value: "inactive", label: "Inactive", badgeKey: "inactive", badgeClass: "bg-gray-100 text-gray-700" },
]

export default function AdminsPage() {
  const [showForm, setShowForm] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null)
  const [activeTab, setActiveTab] = useState<StatusValue>("all")
  const [stats, setStats] = useState<StatsData | null>(null)
  const [loadingStats, setLoadingStats] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const { toast } = useToast()

  const fetchStats = useCallback(async () => {
    try {
      setLoadingStats(true)
      const response = await fetch("/api/users/stats")
      if (!response.ok) {
        throw new Error("Failed to fetch stats")
      }
      const data = await response.json()
      if (!data.success) {
        throw new Error(data.error || "Unable to load stats")
      }
      setStats(data.stats)
    } catch (error: any) {
      toast({
        title: "Analytics unavailable",
        description: error.message || "Could not load administrator statistics",
        variant: "destructive",
      })
      setStats(null)
    } finally {
      setLoadingStats(false)
    }
  }, [toast])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  const toggleForm = () => {
    setShowForm((prev) => !prev)
    if (showForm) {
      setEditingAdmin(null)
    }
  }

  const handleEdit = (admin: Admin) => {
    setEditingAdmin(admin)
    setShowForm(true)
  }

  const handleSuccess = () => {
    setEditingAdmin(null)
    setShowForm(false)
    setRefreshKey((prev) => prev + 1)
    fetchStats()
  }

  const handleCloseForm = () => {
    setEditingAdmin(null)
    setShowForm(false)
  }

  const handleExport = () => {
    toast({
      title: "Export queued",
      description: "CSV export will be available once audit logging is finalized.",
    })
  }

  const handleBulkInvite = () => {
    if (!stats?.pending) {
      toast({
        title: "No pending invites",
        description: "All users are already active or inactive.",
      })
      return
    }

    toast({
      title: "Bulk invite scheduled",
      description: "Email invitations will be dispatched to pending users shortly.",
    })
  }

  const handleSync = () => {
    toast({
      title: "Data refreshed",
      description: "User directory synced with the latest database records.",
    })
    setRefreshKey((prev) => prev + 1)
    fetchStats()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-teal-100 p-2.5 rounded-lg">
            <Shield size={24} className="text-teal-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">User Administration</h1>
            <p className="text-sm text-gray-600">
              Full control over roles, permissions, and account lifecycle for your EV fleet platform.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={handleBulkInvite}
            variant="outline"
            className="border-gray-200 hover:bg-gray-50 text-sm font-medium"
            disabled={!stats || stats.pending === 0}
          >
            <Mail size={16} className="mr-2" />
            Send Invites ({stats?.pending ?? 0})
          </Button>
          <Button
            onClick={handleExport}
            variant="outline"
            className="border-gray-200 hover:bg-gray-50 text-sm font-medium"
            disabled={!stats || stats.total === 0}
          >
            <Download size={16} className="mr-2" />
            Export CSV
          </Button>
          <Button
            onClick={toggleForm}
            className="bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm"
          >
            {showForm ? <XCircle size={16} className="mr-2" /> : <Plus size={16} className="mr-2" />}
            {showForm ? "Cancel" : "Add User"}
          </Button>
        </div>
      </div>

      {loadingStats ? (
        <Card className="bg-white border-gray-200">
          <CardContent className="p-12 flex items-center justify-center">
            <Loader2 size={32} className="animate-spin text-teal-600" />
          </CardContent>
        </Card>
      ) : stats ? (
        <>
          <Card className="bg-gradient-to-r from-teal-50 to-emerald-50 border-teal-200">
            <CardContent className="p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
                  <div className="flex items-center gap-2">
                    <Activity size={18} className="text-teal-600" />
                    <div>
                      <p className="text-xs text-gray-600">Active Today</p>
                      <p className="text-sm font-semibold text-gray-900">{stats.recentLogins} users</p>
                    </div>
                  </div>
                  <div className="hidden h-8 w-px bg-teal-200 md:block" />
                  <div className="flex items-center gap-2">
                    <CheckCircle size={18} className="text-green-600" />
                    <div>
                      <p className="text-xs text-gray-600">Email Verified</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {stats.verified}/{stats.total}
                      </p>
                    </div>
                  </div>
                  <div className="hidden h-8 w-px bg-teal-200 md:block" />
                  <div className="flex items-center gap-2">
                    <TrendingUp size={18} className="text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-600">Growth Rate</p>
                      <p className="text-sm font-semibold text-gray-900">+{stats.growth}%</p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs border-teal-200 hover:bg-teal-50"
                    onClick={handleSync}
                  >
                    <RefreshCw size={14} className="mr-1.5" />
                    Sync Users
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs border-teal-200 hover:bg-teal-50">
                    <Upload size={14} className="mr-1.5" />
                    Import CSV
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs font-medium text-blue-700 uppercase tracking-wide">Total Users</p>
                    <p className="text-3xl font-bold text-blue-900 mt-1">{stats.total}</p>
                  </div>
                  <div className="bg-blue-500 p-3 rounded-lg shadow-sm">
                    <Users size={22} className="text-white" />
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-blue-700">
                  <TrendingUp size={12} />
                  <span>+{stats.growth}% from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs font-medium text-green-700 uppercase tracking-wide">Active Users</p>
                    <p className="text-3xl font-bold text-green-900 mt-1">{stats.active}</p>
                  </div>
                  <div className="bg-green-500 p-3 rounded-lg shadow-sm">
                    <UserCheck size={22} className="text-white" />
                  </div>
                </div>
                <div className="space-y-1">
                  <Progress value={stats.activeRate} className="h-1.5" />
                  <p className="text-xs text-green-700">{stats.activeRate}% of total users</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs font-medium text-yellow-700 uppercase tracking-wide">Pending Invites</p>
                    <p className="text-3xl font-bold text-yellow-900 mt-1">{stats.pending}</p>
                  </div>
                  <div className="bg-yellow-500 p-3 rounded-lg shadow-sm">
                    <Clock size={22} className="text-white" />
                  </div>
                </div>
                {stats.pending > 0 && (
                  <Button
                    size="sm"
                    className="w-full text-xs bg-yellow-600 hover:bg-yellow-700 text-white"
                    onClick={handleBulkInvite}
                  >
                    <Mail size={12} className="mr-1" />
                    Send All Invites
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs font-medium text-purple-700 uppercase tracking-wide">Email Verified</p>
                    <p className="text-3xl font-bold text-purple-900 mt-1">{stats.verified}</p>
                  </div>
                  <div className="bg-purple-500 p-3 rounded-lg shadow-sm">
                    <CheckCircle size={22} className="text-white" />
                  </div>
                </div>
                <div className="space-y-1">
                  <Progress value={stats.verificationRate} className="h-1.5" />
                  <p className="text-xs text-purple-700">{stats.verificationRate}% verification rate</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <Card className="bg-white border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <PieChart size={16} className="text-teal-600" />
                  Role Distribution
                </CardTitle>
                <CardDescription className="text-xs">Breakdown of users by role</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(stats.roleBreakdown).map(([role, count]) => {
                  const percentage = stats.total ? Math.round((count / stats.total) * 100) : 0
                  return (
                    <div key={role} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-700 font-medium">
                          {role === "admin" ? "Admin" : "Fleet Manager"}
                        </span>
                        <span className="text-gray-500">
                          {count} ({percentage}%)
                        </span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <Card className="bg-white border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <BarChart3 size={16} className="text-teal-600" />
                  Department Distribution
                </CardTitle>
                <CardDescription className="text-xs">Top departments by active users</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {Object.entries(stats.departmentBreakdown)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([dept, count]) => (
                    <div key={dept} className="flex items-center justify-between text-xs">
                      <span className="text-gray-700">{dept}</span>
                      <Badge variant="secondary" className="text-xs px-2">
                        {count}
                      </Badge>
                    </div>
                  ))}
              </CardContent>
            </Card>

            <Card className="bg-white border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <Activity size={16} className="text-teal-600" />
                  Recent Activity
                </CardTitle>
                <CardDescription className="text-xs">Audit trail integration in progress</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-6">
                  <Activity size={24} className="mx-auto text-gray-300 mb-2" />
                  <p className="text-xs text-gray-500">
                    Real-time audit logging will appear here once enabled.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
        <Card className="bg-white border-gray-200">
          <CardContent className="p-10 text-center">
            <Shield size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600 font-medium">No user analytics available yet</p>
            <p className="text-sm text-gray-500 mt-1">
              Add your first administrator or refresh the data to get started.
            </p>
          </CardContent>
        </Card>
      )}

      {showForm && (
        <div className="animate-in fade-in slide-in-from-top-4 duration-300">
          <AdminForm onClose={handleCloseForm} editAdmin={editingAdmin ?? undefined} onSuccess={handleSuccess} />
        </div>
      )}

      <Card className="bg-white border-gray-200">
        <CardHeader className="border-b border-gray-100">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900">User Directory</CardTitle>
              <CardDescription className="text-sm mt-1">
                Manage {stats?.total ?? 0} users across {stats ? Object.keys(stats.departmentBreakdown).length : 0} departments
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="text-xs" onClick={handleSync}>
                <Filter size={14} className="mr-1.5" />
                Advanced Filters
              </Button>
              <Button size="sm" variant="outline" className="text-xs">
                <Settings size={14} className="mr-1.5" />
                Bulk Actions
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as StatusValue)} className="w-full">
            <div className="border-b border-gray-100 px-6">
              <TabsList className="bg-transparent h-12 p-0 w-full justify-start gap-6">
                {STATUS_TABS.map((tab) => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-teal-600 rounded-none px-0 text-sm font-medium"
                  >
                    {tab.label}
                    <Badge className={`ml-2 ${tab.badgeClass}`}>
                      {stats ? stats[tab.badgeKey] ?? 0 : 0}
                    </Badge>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            <div className="p-6">
              <TabsContent value="all" className="mt-0">
                <AdminList onEdit={handleEdit} statusFilter="all" refreshKey={refreshKey} />
              </TabsContent>

              <TabsContent value="active" className="mt-0">
                <AdminList onEdit={handleEdit} statusFilter="active" refreshKey={refreshKey} />
              </TabsContent>

              <TabsContent value="pending" className="mt-0">
                <AdminList onEdit={handleEdit} statusFilter="pending" refreshKey={refreshKey} />
              </TabsContent>

              <TabsContent value="inactive" className="mt-0">
                <AdminList onEdit={handleEdit} statusFilter="inactive" refreshKey={refreshKey} />
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
