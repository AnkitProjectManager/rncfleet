"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { VehicleForm } from "@/components/dashboard/vehicle-form"
import { VehicleList } from "@/components/dashboard/vehicle-list"
import { Plus } from "lucide-react"

export default function VehiclesPage() {
  const [showForm, setShowForm] = useState(false)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">EV Fleet</h1>
          <p className="text-sm text-gray-600 mt-1">Manage your electric vehicle fleet</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium">
          <Plus size={16} className="mr-2" />
          Add EV
        </Button>
      </div>

      {showForm && (
        <div className="mb-6">
          <VehicleForm onClose={() => setShowForm(false)} />
        </div>
      )}

      <VehicleList />
    </div>
  )
}
