export type AdminRole = "admin" | "fleet_manager"

export type AdminStatus = "active" | "inactive" | "pending"

export type AdminPermissionKey =
  | "manageUsers"
  | "manageVehicles"
  | "manageServices"
  | "manageQuotations"
  | "manageFleetControls"
  | "viewReports"
  | "manageBilling"
  | "exportData"

export type AdminPermissions = Record<AdminPermissionKey, boolean>

export interface Admin {
  _id: string
  name: string
  email: string
  role: AdminRole
  department?: string
  phone?: string
  emailVerified?: Date | string | null
  status: AdminStatus
  createdAt?: string
  updatedAt?: string
  lastLogin?: string
  notes?: string
  permissions?: AdminPermissions
}

export interface AdminUpsertPayload {
  email: string
  name: string
  role: AdminRole
  department: string
  phone?: string
  permissions: AdminPermissions
  notes?: string
  password?: string
  status?: AdminStatus
}

export interface UsersResponse {
  users: Admin[]
}

export interface UserResponse {
  user: Admin
}

export type UsersQueryFilters = Partial<{
  status: AdminStatus
  role: AdminRole
}>
