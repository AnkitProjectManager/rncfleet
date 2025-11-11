// API utility functions for frontend-backend communication

import type { AdminUpsertPayload, UsersQueryFilters, UsersResponse, UserResponse } from "@/types/admin"

type FetchOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"
  body?: unknown
  headers?: Record<string, string>
}

class APIError extends Error {
  status: number
  
  constructor(message: string, status: number) {
    super(message)
    this.status = status
    this.name = "APIError"
  }
}

async function fetcher<TResponse>(url: string, options: FetchOptions = {}): Promise<TResponse> {
  const { method = "GET", body, headers = {} } = options

  const config: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  }

  if (body) {
    config.body = JSON.stringify(body)
  }

  const response = await fetch(url, config)
  const data = await response.json()

  if (!response.ok) {
    throw new APIError(data.error || "Something went wrong", response.status)
  }

  return data as TResponse
}

// Users API
export const usersAPI = {
  getAll: (filters?: UsersQueryFilters) => {
    const params = new URLSearchParams()
    if (filters?.status) params.append("status", filters.status)
    if (filters?.role) params.append("role", filters.role)
    const query = params.toString()
    const url = query ? `/api/users?${query}` : "/api/users"
    return fetcher<UsersResponse>(url)
  },

  getById: (id: string) => fetcher<UserResponse>(`/api/users/${id}`),

  create: (userData: AdminUpsertPayload) => fetcher<UserResponse>("/api/users", { method: "POST", body: userData }),

  update: (id: string, updates: Partial<AdminUpsertPayload>) =>
    fetcher<UserResponse>(`/api/users/${id}`, { method: "PATCH", body: updates }),

  delete: (id: string) => fetcher<{ message: string }>(`/api/users/${id}`, { method: "DELETE" }),
}

// Vehicles API
export const vehiclesAPI = {
  getAll: (status?: string) => {
    const params = status && status !== "all" ? `?status=${status}` : ""
    return fetcher(`/api/vehicles${params}`)
  },

  getById: (id: string) => fetcher(`/api/vehicles/${id}`),

  create: (vehicleData: {
    vin: string
    licensePlate: string
    make: string
    model: string
    year: number
    batteryCapacity?: number
    currentCharge?: number
    mileage?: number
    status?: string
  }) => fetcher("/api/vehicles", { method: "POST", body: vehicleData }),

  update: (id: string, updates: any) =>
    fetcher(`/api/vehicles/${id}`, { method: "PUT", body: updates }),

  delete: (id: string) => fetcher(`/api/vehicles/${id}`, { method: "DELETE" }),
}

// Service Requests API
export const serviceRequestsAPI = {
  getAll: (status?: string) => {
    const params = status && status !== "all" ? `?status=${status}` : ""
    return fetcher(`/api/service-requests${params}`)
  },

  getById: (id: string) => fetcher(`/api/service-requests/${id}`),

  create: (requestData: {
    vehicleId: string
    serviceType: string
    description: string
    priority?: string
    scheduledDate?: string
    estimatedCost?: number
  }) => fetcher("/api/service-requests", { method: "POST", body: requestData }),

  update: (id: string, updates: any) =>
    fetcher(`/api/service-requests/${id}`, { method: "PATCH", body: updates }),

  delete: (id: string) =>
    fetcher(`/api/service-requests/${id}`, { method: "DELETE" }),
}

// Quotations API
export const quotationsAPI = {
  getAll: (status?: string) => {
    const params = status && status !== "all" ? `?status=${status}` : ""
    return fetcher(`/api/quotations${params}`)
  },

  getById: (id: string) => fetcher(`/api/quotations/${id}`),

  create: (quotationData: {
    vehicles: string[]
    services: Array<{ name: string; price: number; category?: string }>
    totalAmount: number
    validUntil?: string
    notes?: string
  }) => fetcher("/api/quotations", { method: "POST", body: quotationData }),

  update: (id: string, updates: any) =>
    fetcher(`/api/quotations/${id}`, { method: "PATCH", body: updates }),

  delete: (id: string) => fetcher(`/api/quotations/${id}`, { method: "DELETE" }),
}

export { APIError }
