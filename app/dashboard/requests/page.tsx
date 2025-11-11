"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { RequestForm } from "@/components/dashboard/request-form"
import { RequestList } from "@/components/dashboard/request-list"
import { Plus } from "lucide-react"

export default function RequestsPage() {
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState<"all" | "pending" | "in-progress" | "completed">("all")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Service & Charging</h1>
          <p className="text-sm text-gray-600 mt-1">Track service requests and charging schedules</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium">
          <Plus size={16} className="mr-2" />
          New Request
        </Button>
      </div>

      {showForm && (
        <div className="mb-6">
          <RequestForm onClose={() => setShowForm(false)} />
        </div>
      )}

      <div className="flex items-center gap-2">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          onClick={() => setFilter("all")}
          className={`text-sm font-medium ${
            filter === "all" 
              ? "bg-teal-600 hover:bg-teal-700 text-white" 
              : "border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
        >
          All
        </Button>
        <Button
          variant={filter === "pending" ? "default" : "outline"}
          onClick={() => setFilter("pending")}
          className={`text-sm font-medium ${
            filter === "pending" 
              ? "bg-teal-600 hover:bg-teal-700 text-white" 
              : "border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
        >
          Waiting
        </Button>
        <Button
          variant={filter === "in-progress" ? "default" : "outline"}
          onClick={() => setFilter("in-progress")}
          className={`text-sm font-medium ${
            filter === "in-progress" 
              ? "bg-teal-600 hover:bg-teal-700 text-white" 
              : "border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
        >
          In Progress
        </Button>
        <Button
          variant={filter === "completed" ? "default" : "outline"}
          onClick={() => setFilter("completed")}
          className={`text-sm font-medium ${
            filter === "completed" 
              ? "bg-teal-600 hover:bg-teal-700 text-white" 
              : "border-gray-300 text-gray-700 hover:bg-gray-50"
          }`}
        >
          Completed
        </Button>
      </div>

      <RequestList filter={filter} onCreateRequest={() => setShowForm(true)} />
    </div>
  )
}
