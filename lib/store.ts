import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { AdminPermissions, AdminRole, AdminStatus } from "@/types/admin"

export interface User {
  id: string
  email: string
  name: string
  role: "user" | "admin"
  authProvider?: "email" | "google"
}

export interface Vehicle {
  id: string
  name: string
  plate: string
  status: "active" | "inactive" | "maintenance"
  mileage: number
  fuelLevel: number
  lastService: string
}

export interface ServiceRequest {
  id: string
  vehicleId: string
  type: string
  status: "pending" | "in-progress" | "completed"
  description: string
  createdAt: string
}

export interface ActivityLog {
  id: string
  userId: string
  action: string
  details: string
  timestamp: string
  ipAddress?: string
}

export interface AdminUser {
  id: string
  email: string
  name: string
  role: AdminRole
  department: string
  phone: string
  createdAt: string
  lastLogin?: string
  status: AdminStatus
  emailVerified: boolean
  permissions: AdminPermissions
  invitedBy?: string
  notes?: string
}

export interface Plan {
  id: string
  name: string
  price: number
  vehicles: number
  requests: number
  admins: number
  features: string[]
}

export interface Subscription {
  id: string
  userId: string
  planId: string
  status: "active" | "cancelled" | "expired"
  startDate: string
  renewalDate: string
  amount: number
}

interface AppStore {
  user: User | null
  vehicles: Vehicle[]
  requests: ServiceRequest[]
  admins: AdminUser[]
  activityLogs: ActivityLog[]
  subscriptions: Subscription[]
  setUser: (user: User | null) => void
  addVehicle: (vehicle: Vehicle) => void
  updateVehicle: (id: string, vehicle: Partial<Vehicle>) => void
  deleteVehicle: (id: string) => void
  addRequest: (request: ServiceRequest) => void
  updateRequest: (id: string, status: string) => void
  addAdmin: (admin: AdminUser) => void
  updateAdmin: (id: string, admin: Partial<AdminUser>) => void
  deleteAdmin: (id: string) => void
  addActivityLog: (log: ActivityLog) => void
  addSubscription: (subscription: Subscription) => void
  updateSubscription: (id: string, subscription: Partial<Subscription>) => void
  cancelSubscription: (id: string) => void
  logout: () => void
  registerUser: (email: string, name: string) => void
}

export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      user: null,
      vehicles: [],
      requests: [],
      admins: [],
      activityLogs: [],
      subscriptions: [],
      setUser: (user) => set({ user }),
      addVehicle: (vehicle) =>
        set((state) => ({
          vehicles: [...state.vehicles, vehicle],
        })),
      updateVehicle: (id, updates) =>
        set((state) => ({
          vehicles: state.vehicles.map((v) => (v.id === id ? { ...v, ...updates } : v)),
        })),
      deleteVehicle: (id) =>
        set((state) => ({
          vehicles: state.vehicles.filter((v) => v.id !== id),
        })),
      addRequest: (request) =>
        set((state) => ({
          requests: [...state.requests, request],
        })),
      updateRequest: (id, status) =>
        set((state) => ({
          requests: state.requests.map((r) => 
            r.id === id ? { ...r, status: status as ServiceRequest["status"] } : r
          ),
        })),
      addAdmin: (admin) =>
        set((state) => ({
          admins: [...state.admins, admin],
        })),
      updateAdmin: (id, updates) =>
        set((state) => ({
          admins: state.admins.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        })),
      deleteAdmin: (id) =>
        set((state) => ({
          admins: state.admins.filter((a) => a.id !== id),
        })),
      addActivityLog: (log) =>
        set((state) => ({
          activityLogs: [...state.activityLogs, log],
        })),
      addSubscription: (subscription) =>
        set((state) => ({
          subscriptions: [...state.subscriptions, subscription],
        })),
      updateSubscription: (id, updates) =>
        set((state) => ({
          subscriptions: state.subscriptions.map((s) => (s.id === id ? { ...s, ...updates } : s)),
        })),
      cancelSubscription: (id) =>
        set((state) => ({
          subscriptions: state.subscriptions.map((s) => (s.id === id ? { ...s, status: "cancelled" } : s)),
        })),
      logout: () => set({ user: null, vehicles: [], requests: [], admins: [], subscriptions: [], activityLogs: [] }),
      registerUser: (email, name) => {
        set((state) => ({
          user: {
            id: crypto.randomUUID(),
            email,
            name,
            role: "user",
            authProvider: "email",
          },
        }))
      },
    }),
    {
      name: "fleet-storage",
    },
  ),
)
