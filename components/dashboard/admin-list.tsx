"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { usersAPI } from "@/lib/api"
import { Trash2, Shield, Mail, Phone, Calendar, Edit2, Eye, Search, Clock, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Admin, AdminRole, AdminStatus, UsersQueryFilters } from "@/types/admin"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
interface AdminListProps {
  onEdit?: (admin: Admin) => void
  statusFilter?: AdminStatus | "all"
  refreshKey?: number
}

export function AdminList({ onEdit, statusFilter, refreshKey = 0 }: AdminListProps) {
  const [admins, setAdmins] = useState<Admin[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<AdminRole | "all">("all")
  const { toast } = useToast()

  // Fetch admins from API
  const fetchAdmins = async () => {
    try {
      setLoading(true)
  const filters: UsersQueryFilters = {}
      if (statusFilter && statusFilter !== "all") filters.status = statusFilter
      if (roleFilter !== "all") filters.role = roleFilter

      const data = await usersAPI.getAll(filters)
      setAdmins(data.users ?? [])
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load administrators",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAdmins()
  }, [statusFilter, roleFilter, refreshKey])

  const handleUpdateStatus = async (id: string, status: AdminStatus) => {
    try {
      await usersAPI.update(id, { status })
      toast({ title: "Success", description: "Status updated successfully" })
      fetchAdmins()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update status",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await usersAPI.delete(id)
      toast({ title: "Success", description: "Administrator deleted successfully" })
      fetchAdmins()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete administrator",
        variant: "destructive",
      })
    }
  }

  const filteredAdmins = admins.filter((admin) => {
    const matchesSearch =
      admin.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      admin.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      admin.department?.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesSearch
  })

  const getStatusColor = (status: AdminStatus) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700 border-green-200"
      case "inactive":
        return "bg-gray-100 text-gray-700 border-gray-200"
      case "pending":
        return "bg-yellow-100 text-yellow-700 border-yellow-200"
      default:
        return "bg-gray-100 text-gray-700 border-gray-200"
    }
  }

  const getRoleColor = (role: AdminRole) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-700 border-purple-200"
      case "fleet_manager":
        return "bg-blue-100 text-blue-700 border-blue-200"
      default:
        return "bg-gray-100 text-gray-700 border-gray-200"
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Never"
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  if (loading) {
    return (
      <Card className="bg-white border-gray-200">
        <CardContent className="p-8 flex items-center justify-center">
          <Loader2 size={32} className="animate-spin text-teal-600" />
        </CardContent>
      </Card>
    )
  }

  if (admins.length === 0) {
    return (
      <Card className="bg-white border-gray-200">
        <CardContent className="p-8 text-center">
          <Shield size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600 font-medium">No administrators added yet</p>
          <p className="text-sm text-gray-500 mt-1">Click "Add Administrator" to create your first user</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card className="bg-white border-gray-200">
        <CardContent className="p-4">
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[250px]">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search by name, email, or department..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 border-gray-200 focus:border-teal-500 focus:ring-teal-500"
                />
              </div>
            </div>
            <Select value={roleFilter} onValueChange={(value: AdminRole | "all") => setRoleFilter(value)}>
              <SelectTrigger className="w-[180px] border-gray-200 focus:border-teal-500">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
                <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="fleet_manager">Fleet Manager</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Admin List */}
      <div className="space-y-3">
        {filteredAdmins.length === 0 ? (
          <Card className="bg-white border-gray-200">
            <CardContent className="p-8 text-center">
              <p className="text-gray-600">No administrators match your filters</p>
            </CardContent>
          </Card>
        ) : (
          filteredAdmins.map((admin) => (
            <Card
              key={admin._id}
              className="bg-white border-gray-200 hover:border-teal-300 transition-colors"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="bg-teal-100 p-3 rounded-lg">
                      <Shield size={20} className="text-teal-600" />
                    </div>
                    <div className="flex-1 space-y-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-base font-semibold text-gray-900">{admin.name}</h3>
                          <Badge className={`text-xs px-2 py-0.5 ${getRoleColor(admin.role)}`}>
                            {admin.role === "admin" ? "Admin" : "Fleet Manager"}
                          </Badge>
                          <Badge className={`text-xs px-2 py-0.5 ${getStatusColor(admin.status)}`}>
                            {admin.status}
                          </Badge>
                          {admin.emailVerified && (
                            <Badge className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 border-blue-200">
                              Verified
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{admin.department}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Mail size={12} className="text-gray-400" />
                          {admin.email}
                        </div>
                        {admin.phone && (
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <Phone size={12} className="text-gray-400" />
                            {admin.phone}
                          </div>
                        )}
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Calendar size={12} className="text-gray-400" />
                          Joined: {formatDate(admin.createdAt)}
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Clock size={12} className="text-gray-400" />
                          Last login: {formatDate(admin.lastLogin)}
                        </div>
                      </div>

                      {admin.notes && (
                        <p className="text-xs text-gray-500 italic bg-gray-50 p-2 rounded">
                          Note: {admin.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs border-gray-200 hover:bg-gray-50"
                        >
                          <Eye size={14} className="mr-1" />
                          Permissions
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <Shield size={18} className="text-teal-600" />
                            {admin.name} - Permissions
                          </DialogTitle>
                          <DialogDescription>
                            {admin.role === "admin" ? "Admin" : "Fleet Manager"} access level
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-2">
                          {admin.permissions && Object.keys(admin.permissions).length > 0 ? (
                            Object.entries(admin.permissions).map(([key, value]) => (
                              <div
                                key={key}
                                className="flex items-center justify-between p-2 bg-gray-50 rounded"
                              >
                                <span className="text-sm text-gray-700">
                                  {key.replace(/([A-Z])/g, " $1").trim()}
                                </span>
                                <Badge
                                  className={
                                    value
                                      ? "bg-green-100 text-green-700 border-green-200"
                                      : "bg-gray-100 text-gray-500 border-gray-200"
                                  }
                                >
                                  {value ? "Allowed" : "Denied"}
                                </Badge>
                              </div>
                            ))
                          ) : (
                            <p className="text-sm text-gray-500">No permissions configured</p>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>

                    <div className="flex gap-2">
                      {onEdit && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onEdit(admin)}
                          className="flex-1 text-xs border-gray-200 hover:bg-gray-50"
                        >
                          <Edit2 size={14} />
                        </Button>
                      )}

                      <Select
                        value={admin.status}
                        onValueChange={(value: AdminStatus) => handleUpdateStatus(admin._id, value)}
                      >
                        <SelectTrigger className="w-28 text-xs border-gray-200 focus:border-teal-500">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                        </SelectContent>
                      </Select>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs border-red-200 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Administrator</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete <strong>{admin.name}</strong>? This action cannot
                              be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(admin._id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
