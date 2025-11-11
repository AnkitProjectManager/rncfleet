"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import { Zap, AlertCircle, CheckCircle2, Clock, FileText, Battery } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const { vehicles, requests } = useStore()

  const stats = [
    {
      title: "Total EVs",
      value: vehicles.length,
      subtitle: "In your fleet",
      icon: Zap,
      color: "bg-teal-100",
      iconColor: "text-teal-600",
    },
    {
      title: "Waiting",
      value: requests.filter((r) => r.status === "pending").length,
      subtitle: "Awaiting service",
      icon: Clock,
      color: "bg-orange-100",
      iconColor: "text-orange-600",
    },
    {
      title: "In Progress",
      value: requests.filter((r) => r.status === "in-progress").length,
      subtitle: "Being serviced",
      icon: Battery,
      color: "bg-amber-100",
      iconColor: "text-amber-600",
    },
    {
      title: "Completed",
      value: requests.filter((r) => r.status === "completed").length,
      subtitle: "This month",
      icon: CheckCircle2,
      color: "bg-emerald-100",
      iconColor: "text-emerald-600",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">EV Fleet Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">Monitor your electric vehicle fleet</p>
        </div>
        <Link href="/dashboard/requests">
          <Button className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium">
            + New Request
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="bg-white border-gray-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-xs text-gray-600 font-medium mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
                    <p className="text-xs text-gray-500">{stat.subtitle}</p>
                  </div>
                  <div className={`${stat.color} p-3 rounded-lg`}>
                    <Icon size={20} className={stat.iconColor} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white border-gray-200 shadow-sm">
          <CardHeader className="border-b border-gray-100 pb-4">
            <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <FileText size={18} />
              Recent Service Requests
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {requests.length === 0 ? (
              <div className="text-center py-12">
                <div className="flex justify-center mb-4">
                  <div className="bg-gray-100 p-4 rounded-full">
                    <FileText size={48} className="text-gray-400" />
                  </div>
                </div>
                <p className="text-gray-900 font-medium mb-2">No service requests yet</p>
                <Link href="/dashboard/requests">
                  <Button variant="outline" className="mt-4 border-gray-300 hover:bg-gray-50 text-sm">
                    Create First Request
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {requests.slice(0, 5).map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{request.type}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{request.description}</p>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ml-4 ${
                        request.status === "completed"
                          ? "bg-green-100 text-green-700"
                          : request.status === "in-progress"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {request.status === "pending" ? "Waiting" : request.status === "in-progress" ? "In Progress" : "Completed"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white border-gray-200 shadow-sm">
          <CardHeader className="border-b border-gray-100 pb-4">
            <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Zap size={18} />
              Fleet Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {vehicles.length === 0 ? (
              <div className="text-center py-12">
                <div className="flex justify-center mb-4">
                  <div className="bg-gray-100 p-4 rounded-full">
                    <Battery size={48} className="text-gray-400" />
                  </div>
                </div>
                <p className="text-gray-900 font-medium mb-2">No EVs in fleet</p>
                <Link href="/dashboard/vehicles">
                  <Button variant="outline" className="mt-4 border-gray-300 hover:bg-gray-50 text-sm">
                    Add EVs
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {vehicles.slice(0, 5).map((vehicle) => (
                  <div key={vehicle.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{vehicle.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{vehicle.plate}</p>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ml-4 ${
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
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
