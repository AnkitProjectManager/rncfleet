"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useStore } from "@/lib/store"
import { Trash2, Edit2, Battery, Gauge } from "lucide-react"

interface VehicleListProps {
  onEdit?: (vehicleId: string) => void
}

export function VehicleList({ onEdit }: VehicleListProps) {
  const { vehicles, deleteVehicle, updateVehicle } = useStore()
  const [editingId, setEditingId] = useState<string | null>(null)

  if (vehicles.length === 0) {
    return (
      <Card className="bg-white border-gray-200">
        <CardContent className="p-12 text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-gray-100 p-4 rounded-full">
              <Battery size={48} className="text-gray-400" />
            </div>
          </div>
          <p className="text-gray-900 font-medium mb-2">No EVs in fleet</p>
          <p className="text-sm text-gray-500">Add your first electric vehicle to get started</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      {vehicles.map((vehicle) => (
        <Card key={vehicle.id} className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="text-base font-semibold text-gray-900">{vehicle.name}</h3>
                <p className="text-xs text-gray-600 mt-1">Plate: {vehicle.plate}</p>

                <div className="flex flex-wrap gap-4 mt-3">
                  <div className="flex items-center gap-2 text-xs">
                    <Gauge size={14} className="text-teal-600" />
                    <span className="text-gray-700">{vehicle.mileage} km</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Battery size={14} className="text-green-600" />
                    <span className="text-gray-700">{vehicle.fuelLevel}% charge</span>
                  </div>
                  <div className="text-xs">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        vehicle.status === "active"
                          ? "bg-green-100 text-green-700"
                          : vehicle.status === "maintenance"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {vehicle.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-gray-300 hover:bg-gray-50 h-8 w-8 p-0"
                  onClick={() => {
                    setEditingId(editingId === vehicle.id ? null : vehicle.id)
                    onEdit?.(vehicle.id)
                  }}
                >
                  <Edit2 size={14} />
                </Button>
                <Button size="sm" variant="outline" className="border-gray-300 hover:bg-gray-50 hover:text-red-600 h-8 w-8 p-0" onClick={() => deleteVehicle(vehicle.id)}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>

            {editingId === vehicle.id && (
              <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Mileage</label>
                  <input
                    type="number"
                    value={vehicle.mileage}
                    onChange={(e) => updateVehicle(vehicle.id, { mileage: Number.parseInt(e.target.value) || 0 })}
                    className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-900 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Fuel Level (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={vehicle.fuelLevel}
                    onChange={(e) => updateVehicle(vehicle.id, { fuelLevel: Number.parseInt(e.target.value) || 0 })}
                    className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-900 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <Button size="sm" onClick={() => setEditingId(null)} className="w-full bg-teal-600 hover:bg-teal-700 text-white">
                  Done Editing
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
