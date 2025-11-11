"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useStore } from "@/lib/store"

interface RequestFormProps {
  onClose: () => void
}

export function RequestForm({ onClose }: RequestFormProps) {
  const [vehicleId, setVehicleId] = useState("")
  const [type, setType] = useState("")
  const [description, setDescription] = useState("")
  const [error, setError] = useState("")
  const { vehicles, addRequest } = useStore()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!vehicleId || !type || !description) {
      setError("Please fill in all fields")
      return
    }

    const trimmedDescription = description.trim()
    if (trimmedDescription.length < 10) {
      setError("Description must be at least 10 characters")
      return
    }

    addRequest({
      id: crypto.randomUUID(),
      vehicleId,
      type,
      status: "pending",
      description: trimmedDescription,
      createdAt: new Date().toISOString().split("T")[0],
    })

    onClose()
  }

  return (
    <Card className="bg-white border-gray-200 shadow-sm">
      <CardHeader className="border-b border-gray-100">
        <CardTitle className="text-lg font-semibold text-gray-900">Create Service/Charging Request</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="vehicle" className="text-sm font-medium text-gray-700">
              Select Vehicle
            </label>
            <Select value={vehicleId} onValueChange={setVehicleId}>
              <SelectTrigger className="mt-1 bg-white border-gray-300 text-gray-900 text-sm focus:border-teal-500 focus:ring-teal-500">
                <SelectValue placeholder="Choose a vehicle" />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    {vehicle.name} ({vehicle.plate})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label htmlFor="type" className="text-sm font-medium text-gray-700">
              Service Type
            </label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="mt-1 bg-white border-gray-300 text-gray-900 text-sm focus:border-teal-500 focus:ring-teal-500">
                <SelectValue placeholder="Select service type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Battery Health Check">Battery Health Check</SelectItem>
                <SelectItem value="Charging System Service">Charging System Service</SelectItem>
                <SelectItem value="Battery Replacement">Battery Replacement</SelectItem>
                <SelectItem value="Motor Inspection">Electric Motor Inspection</SelectItem>
                <SelectItem value="Cooling System Service">Cooling System Service</SelectItem>
                <SelectItem value="Brake Regeneration Service">Brake Regeneration Service</SelectItem>
                <SelectItem value="Tire Replacement">Tire Replacement</SelectItem>
                <SelectItem value="Software Update">Software/Firmware Update</SelectItem>
                <SelectItem value="Charging Port Repair">Charging Port Repair</SelectItem>
                <SelectItem value="High Voltage System Check">High Voltage System Check</SelectItem>
                <SelectItem value="General EV Maintenance">General EV Maintenance</SelectItem>
                <SelectItem value="Accident Repair">Accident Repair</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label htmlFor="description" className="text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="description"
              placeholder="Describe the issue, charging need, or maintenance required..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              rows={4}
            />
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}

          <div className="flex gap-2 pt-4">
            <Button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium">
              Create Request
            </Button>
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 border-gray-300 hover:bg-gray-50 text-sm font-medium">
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
