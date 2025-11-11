import type { AdminRole, AdminPermissions } from "@/types/admin"

// Role definitions with default permissions
export const ROLE_PERMISSIONS: Record<AdminRole, AdminPermissions> = {
  admin: {
    manageUsers: true,
    manageVehicles: true,
    manageServices: true,
    manageQuotations: true,
    manageFleetControls: true,
    viewReports: true,
    manageBilling: true,
    exportData: true,
  },
  fleet_manager: {
    manageUsers: false,
    manageVehicles: true,
    manageServices: true,
    manageQuotations: true,
    manageFleetControls: true,
    viewReports: true,
    manageBilling: false,
    exportData: true,
  },
}

export const ROLE_LABELS: Record<AdminRole, string> = {
  admin: "Administrator",
  fleet_manager: "Fleet Manager",
}

export const ROLE_DESCRIPTIONS: Record<AdminRole, string> = {
  admin: "Full system access including user management, billing, and all fleet operations",
  fleet_manager: "Manage vehicles, services, quotations, and fleet operations (no user/billing access)",
}

export const DEPARTMENT_OPTIONS = [
  "Administration",
  "Fleet Operations",
  "Service & Maintenance",
  "Finance",
  "IT & Technology",
  "Customer Support",
  "Safety & Compliance",
]
