"use client"

import type React from "react"

import { useState } from "react"
import type { CheckedState } from "@radix-ui/react-checkbox"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { usersAPI } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { ROLE_PERMISSIONS, DEPARTMENT_OPTIONS } from "@/lib/admin-roles"
import { Mail, Shield, Info, Loader2 } from "lucide-react"
import type {
  Admin,
  AdminPermissions,
  AdminPermissionKey,
  AdminRole,
  AdminUpsertPayload,
} from "@/types/admin"

interface AdminFormProps {
  onClose: () => void
  editAdmin?: Admin
  onSuccess?: () => void
}

export function AdminForm({ onClose, editAdmin, onSuccess }: AdminFormProps) {
  const [email, setEmail] = useState(editAdmin?.email || "")
  const [name, setName] = useState(editAdmin?.name || "")
  const [phone, setPhone] = useState(editAdmin?.phone || "")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<AdminRole>(editAdmin?.role || "fleet_manager")
  const [department, setDepartment] = useState(editAdmin?.department || "Fleet Operations")
  const [notes, setNotes] = useState(editAdmin?.notes || "")
  const [sendInvite, setSendInvite] = useState(true)
  const [customPermissions, setCustomPermissions] = useState<AdminPermissions>(
    editAdmin?.permissions ? { ...editAdmin.permissions } : { ...ROLE_PERMISSIONS[editAdmin?.role || "fleet_manager"] }
  )
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const trimmedEmail = email.trim().toLowerCase()
    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()

    if (!trimmedEmail || !trimmedName || !role || !department) {
      setError("Please fill in all required fields")
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address")
      return
    }

    if (trimmedPhone && !/^[\d\s\-\+\(\)]+$/.test(trimmedPhone)) {
      setError("Please enter a valid phone number")
      return
    }

    if (!editAdmin && !password && !sendInvite) {
      setError("Password is required if not sending invite")
      return
    }

    try {
      setLoading(true)
      
      const userData: AdminUpsertPayload = {
        email: trimmedEmail,
        name: trimmedName,
        role,
        department,
        phone: trimmedPhone,
        permissions: customPermissions,
        notes: notes.trim(),
      }

      if (password) {
        userData.password = password
      }

      if (editAdmin) {
        await usersAPI.update(editAdmin._id, userData)
        toast({ title: "Success", description: "Administrator updated successfully" })
      } else {
        await usersAPI.create(userData)
        toast({ title: "Success", description: "Administrator created successfully" })
      }

      onSuccess?.()
      onClose()
    } catch (error: any) {
      setError(error.message || "Failed to save administrator")
      toast({
        title: "Error",
        description: error.message || "Failed to save administrator",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRoleChange = (newRole: AdminRole) => {
    setRole(newRole)
    if (newRole === "admin") {
      setCustomPermissions({ ...ROLE_PERMISSIONS.admin })
    } else {
      setCustomPermissions({ ...ROLE_PERMISSIONS.fleet_manager })
    }
  }

  const updatePermission = (key: AdminPermissionKey, value: boolean) => {
    setCustomPermissions((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <Card className="bg-white border-teal-100">
      <CardHeader className="border-b border-teal-50">
        <CardTitle className="text-gray-900 flex items-center gap-2">
          <Shield size={20} className="text-teal-600" />
          {editAdmin ? "Edit Administrator" : "Add New Administrator"}
        </CardTitle>
        <CardDescription className="text-sm text-gray-600">
          {editAdmin
            ? "Update administrator details and permissions"
            : "Create a new user account with specific role and permissions"}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Info size={14} className="text-teal-600" />
              Basic Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                  Full Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="e.g., John Smith"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 border-gray-200 focus:border-teal-500 focus:ring-teal-500"
                />
              </div>

              <div>
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="e.g., john@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 border-gray-200 focus:border-teal-500 focus:ring-teal-500"
                  disabled={!!editAdmin}
                />
              </div>

              <div>
                <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="e.g., +1 (555) 123-4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 border-gray-200 focus:border-teal-500 focus:ring-teal-500"
                />
              </div>

              {!editAdmin && (
                <div>
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Password {!sendInvite && <span className="text-red-500">*</span>}
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Leave empty to send invite"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 border-gray-200 focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>
              )}

              <div>
                <Label htmlFor="department" className="text-sm font-medium text-gray-700">
                  Department <span className="text-red-500">*</span>
                </Label>
                <Select value={department} onValueChange={setDepartment}>
                  <SelectTrigger className="mt-1 border-gray-200 focus:border-teal-500 focus:ring-teal-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Role & Permissions */}
          <div className="space-y-4 p-4 bg-teal-50 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Shield size={14} className="text-teal-600" />
              Role & Permissions
            </h3>
            <div>
              <Label htmlFor="role" className="text-sm font-medium text-gray-700">
                User Role <span className="text-red-500">*</span>
              </Label>
              <Select value={role} onValueChange={(value: AdminRole) => handleRoleChange(value)}>
                <SelectTrigger className="mt-1 bg-white border-gray-200 focus:border-teal-500 focus:ring-teal-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">
                    <div>
                      <div className="font-medium">Admin</div>
                      <div className="text-xs text-gray-500">Full system access</div>
                    </div>
                  </SelectItem>
                  <SelectItem value="fleet_manager">
                    <div>
                      <div className="font-medium">Fleet Manager</div>
                      <div className="text-xs text-gray-500">Manage fleet operations</div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">Permissions</Label>
              <div className="grid grid-cols-2 gap-3">
                {(Object.keys(customPermissions) as AdminPermissionKey[]).map((perm) => (
                  <div key={perm} className="flex items-center space-x-2">
                    <Checkbox
                      id={perm}
                      checked={customPermissions[perm]}
                      onCheckedChange={(checked: CheckedState) => updatePermission(perm, checked === true)}
                      className="border-teal-300 data-[state=checked]:bg-teal-600"
                    />
                    <Label
                      htmlFor={perm}
                      className="text-xs font-normal text-gray-700 cursor-pointer"
                    >
                      {perm.replace(/([A-Z])/g, " $1").trim()}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Additional Options */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="notes" className="text-sm font-medium text-gray-700">
                Notes (Optional)
              </Label>
              <Textarea
                id="notes"
                placeholder="Add any additional notes or comments..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 border-gray-200 focus:border-teal-500 focus:ring-teal-500 min-h-[80px]"
              />
            </div>

            {!editAdmin && (
              <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg">
                <Checkbox
                  id="sendInvite"
                  checked={sendInvite}
                  onCheckedChange={(checked) => setSendInvite(checked as boolean)}
                  className="border-blue-300 data-[state=checked]:bg-blue-600"
                />
                <Label htmlFor="sendInvite" className="text-sm text-gray-700 cursor-pointer flex items-center gap-2">
                  <Mail size={14} className="text-blue-600" />
                  Send email invitation to this user
                </Label>
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-medium"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                editAdmin ? "Update Administrator" : "Add Administrator"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="w-24 border-gray-200 hover:bg-gray-50"
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
