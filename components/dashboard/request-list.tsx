"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useStore } from "@/lib/store"
import { Trash2, CheckCircle2, Clock, AlertCircle } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface RequestListProps {
  filter?: "all" | "pending" | "in-progress" | "completed"
  onCreateRequest?: () => void
}

export function RequestList({ filter = "all", onCreateRequest }: RequestListProps) {
  const { requests, vehicles, updateRequest, deleteVehicle } = useStore()

  const getVehicleName = (vehicleId: string) => {
    return vehicles.find((v) => v.id === vehicleId)?.name || "Unknown Vehicle"
  }

  const filteredRequests = requests.filter((r) => filter === "all" || r.status === filter)

  if (requests.length === 0) {
    return (
      <Card className="bg-white border-gray-200">
        <CardContent className="p-12 text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-gray-100 p-4 rounded-full">
              <AlertCircle size={48} className="text-gray-400" />
            </div>
          </div>
          <p className="text-gray-900 font-medium mb-2">No service requests yet</p>
          <p className="text-sm text-gray-500 mb-4">Create your first service or charging request!</p>
          <Button onClick={onCreateRequest} className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium">
            Create Request
          </Button>
        </CardContent>
      </Card>
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 size={16} className="text-teal-600" />
      case "in-progress":
        return <Clock size={16} className="text-blue-600" />
      default:
        return <AlertCircle size={16} className="text-orange-500" />
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {filteredRequests.map((request) => (
          <Card key={request.id} className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="mt-0.5">{getStatusIcon(request.status)}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-gray-900">{request.type}</h3>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          request.status === "completed"
                            ? "bg-teal-100 text-teal-700"
                            : request.status === "in-progress"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {request.status === "pending" ? "Waiting" : request.status === "in-progress" ? "In Progress" : "Completed"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5">Vehicle: {getVehicleName(request.vehicleId)}</p>
                    <p className="text-sm text-gray-700 mt-2">{request.description}</p>
                    <p className="text-xs text-gray-500 mt-2">Created: {request.createdAt}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {request.status !== "completed" && (
                    <Select
                      value={request.status}
                      onValueChange={(value) =>
                        updateRequest(request.id, value as "pending" | "in-progress" | "completed")
                      }
                    >
                      <SelectTrigger className="w-32 bg-white border-gray-300 text-gray-900 text-xs h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                  <Button size="sm" variant="outline" className="border-gray-300 hover:bg-gray-50 hover:text-red-600 h-8 w-8 p-0" onClick={() => deleteVehicle(request.id)}>
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
