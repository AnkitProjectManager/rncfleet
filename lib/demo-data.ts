import type { AdminUser } from "./store"
import { ROLE_PERMISSIONS } from "./admin-roles"

export const DEMO_ADMINS: Omit<AdminUser, "id">[] = [
  {
    email: "admin@evfleet.com",
    name: "System Administrator",
    role: "admin",
    department: "Administration",
    phone: "+1 (555) 100-0001",
    createdAt: "2024-01-15",
    lastLogin: "2024-03-21",
    status: "active",
    emailVerified: true,
    permissions: ROLE_PERMISSIONS.admin,
    invitedBy: "System",
    notes: "Primary system administrator with full access",
  },
  {
    email: "michael.chen@evfleet.com",
    name: "Michael Chen",
    role: "fleet_manager",
    department: "Fleet Operations",
    phone: "+1 (555) 234-5678",
    createdAt: "2024-01-20",
    lastLogin: "2024-03-21",
    status: "active",
    emailVerified: true,
    permissions: ROLE_PERMISSIONS.fleet_manager,
    invitedBy: "System Administrator",
    notes: "Senior fleet manager - manages daily operations and vehicle assignments",
  },
  {
    email: "emily.rodriguez@evfleet.com",
    name: "Emily Rodriguez",
    role: "fleet_manager",
    department: "Service & Maintenance",
    phone: "+1 (555) 345-6789",
    createdAt: "2024-02-01",
    lastLogin: "2024-03-21",
    status: "active",
    emailVerified: true,
    permissions: ROLE_PERMISSIONS.fleet_manager,
    invitedBy: "System Administrator",
    notes: "Handles all service requests and maintenance scheduling",
  },
]

export function generateDemoAdmins(): AdminUser[] {
  return DEMO_ADMINS.map((admin) => ({
    ...admin,
    id: crypto.randomUUID(),
  }))
}
