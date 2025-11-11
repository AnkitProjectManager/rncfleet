"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useStore } from "@/lib/store"
import { 
  FileText, 
  Plus, 
  CheckCircle2, 
  Clock, 
  XCircle,
  Send,
  ChevronDown,
  ChevronUp,
  Calendar,
  DollarSign,
  Download
} from "lucide-react"

interface ServiceItem {
  id: string
  name: string
  category: string
  basePrice: number
  description: string
}

interface Quote {
  id: string
  vehicleIds: string[]
  services: string[]
  status: "draft" | "pending" | "approved" | "rejected"
  totalAmount: number
  notes: string
  createdAt: string
  validUntil: string
  responseDate?: string
}

const availableServices: ServiceItem[] = [
  {
    id: "battery-health",
    name: "Battery Health Check",
    category: "Battery",
    basePrice: 150,
    description: "Comprehensive battery diagnostics and health assessment"
  },
  {
    id: "charging-service",
    name: "Charging System Service",
    category: "Charging",
    basePrice: 200,
    description: "Complete charging system inspection and maintenance"
  },
  {
    id: "battery-replacement",
    name: "Battery Pack Replacement",
    category: "Battery",
    basePrice: 8500,
    description: "Full battery pack replacement with warranty"
  },
  {
    id: "motor-inspection",
    name: "Electric Motor Inspection",
    category: "Drivetrain",
    basePrice: 250,
    description: "Detailed motor performance analysis"
  },
  {
    id: "cooling-service",
    name: "Cooling System Service",
    category: "Thermal",
    basePrice: 180,
    description: "Coolant system inspection and fluid replacement"
  },
  {
    id: "brake-regen",
    name: "Brake Regeneration Service",
    category: "Brakes",
    basePrice: 220,
    description: "Regenerative braking system calibration"
  },
  {
    id: "tire-replacement",
    name: "Tire Replacement (Set of 4)",
    category: "Tires",
    basePrice: 800,
    description: "Premium EV-rated tire replacement"
  },
  {
    id: "software-update",
    name: "Software/Firmware Update",
    category: "Software",
    basePrice: 100,
    description: "Latest software updates and performance tuning"
  },
  {
    id: "charging-port",
    name: "Charging Port Repair",
    category: "Charging",
    basePrice: 350,
    description: "Charging port diagnostics and repair"
  },
  {
    id: "hv-system",
    name: "High Voltage System Check",
    category: "Electrical",
    basePrice: 300,
    description: "Safety inspection of high voltage components"
  },
  {
    id: "general-maintenance",
    name: "General EV Maintenance",
    category: "Maintenance",
    basePrice: 400,
    description: "Comprehensive 50-point inspection"
  },
  {
    id: "suspension-service",
    name: "Suspension Service",
    category: "Chassis",
    basePrice: 450,
    description: "Suspension system inspection and alignment"
  }
]

export default function QuotationsPage() {
  const { vehicles } = useStore()
  const [showNewQuote, setShowNewQuote] = useState(false)
  const [selectedVehicles, setSelectedVehicles] = useState<string[]>([])
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [notes, setNotes] = useState("")
  const [expandedCategory, setExpandedCategory] = useState<string | null>("Battery")
  const [quotes, setQuotes] = useState<Quote[]>([
    {
      id: "Q-001",
      vehicleIds: [],
      services: ["battery-health", "charging-service"],
      status: "approved",
      totalAmount: 1750,
      notes: "Quarterly maintenance for 5 vehicles",
      createdAt: "2025-11-01",
      validUntil: "2025-11-30",
      responseDate: "2025-11-03"
    },
    {
      id: "Q-002",
      vehicleIds: [],
      services: ["software-update", "motor-inspection"],
      status: "pending",
      totalAmount: 1400,
      notes: "Software updates needed for fleet",
      createdAt: "2025-11-08",
      validUntil: "2025-12-08"
    }
  ])

  const categories = Array.from(new Set(availableServices.map(s => s.category)))

  const handleVehicleToggle = (vehicleId: string) => {
    setSelectedVehicles(prev =>
      prev.includes(vehicleId)
        ? prev.filter(id => id !== vehicleId)
        : [...prev, vehicleId]
    )
  }

  const handleServiceToggle = (serviceId: string) => {
    setSelectedServices(prev =>
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    )
  }

  const handleSelectAllVehicles = () => {
    if (selectedVehicles.length === vehicles.length) {
      setSelectedVehicles([])
    } else {
      setSelectedVehicles(vehicles.map(v => v.id))
    }
  }

  const calculateTotal = () => {
    const servicesTotal = selectedServices.reduce((sum, serviceId) => {
      const service = availableServices.find(s => s.id === serviceId)
      return sum + (service?.basePrice || 0)
    }, 0)
    return servicesTotal * selectedVehicles.length
  }

  const handleSubmitQuote = () => {
    const newQuote: Quote = {
      id: `Q-${String(quotes.length + 1).padStart(3, '0')}`,
      vehicleIds: selectedVehicles,
      services: selectedServices,
      status: "pending",
      totalAmount: calculateTotal(),
      notes: notes,
      createdAt: new Date().toISOString().split('T')[0],
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
    
    setQuotes(prev => [newQuote, ...prev])
    setShowNewQuote(false)
    setSelectedVehicles([])
    setSelectedServices([])
    setNotes("")
  }

  const getStatusColor = (status: Quote["status"]) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700"
      case "pending":
        return "bg-orange-100 text-orange-700"
      case "rejected":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getStatusIcon = (status: Quote["status"]) => {
    switch (status) {
      case "approved":
        return <CheckCircle2 size={16} className="text-green-600" />
      case "pending":
        return <Clock size={16} className="text-orange-600" />
      case "rejected":
        return <XCircle size={16} className="text-red-600" />
      default:
        return <FileText size={16} className="text-gray-600" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Service Quotations</h1>
          <p className="text-sm text-gray-600 mt-1">Request quotes for EV services and maintenance</p>
        </div>
        <Button 
          onClick={() => setShowNewQuote(!showNewQuote)}
          className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium"
        >
          <Plus size={16} className="mr-2" />
          {showNewQuote ? "Cancel" : "New Quote Request"}
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total Quotes</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{quotes.length}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <FileText size={20} className="text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {quotes.filter(q => q.status === "pending").length}
                </p>
              </div>
              <div className="bg-orange-100 p-3 rounded-lg">
                <Clock size={20} className="text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {quotes.filter(q => q.status === "approved").length}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle2 size={20} className="text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total Value</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  ${quotes.reduce((sum, q) => sum + q.totalAmount, 0).toLocaleString()}
                </p>
              </div>
              <div className="bg-teal-100 p-3 rounded-lg">
                <DollarSign size={20} className="text-teal-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* New Quote Form */}
      {showNewQuote && (
        <Card className="bg-white border-gray-200">
          <CardHeader className="border-b border-gray-100">
            <CardTitle className="text-lg font-semibold text-gray-900">Create New Quote Request</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <Tabs defaultValue="vehicles" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="vehicles" className="text-sm">
                  Select EVs ({selectedVehicles.length})
                </TabsTrigger>
                <TabsTrigger value="services" className="text-sm">
                  Select Services ({selectedServices.length})
                </TabsTrigger>
                <TabsTrigger value="review" className="text-sm">
                  Review & Submit
                </TabsTrigger>
              </TabsList>

              {/* Vehicles Selection */}
              <TabsContent value="vehicles" className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-900">Select Vehicles for Quote</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSelectAllVehicles}
                    className="text-xs"
                  >
                    {selectedVehicles.length === vehicles.length ? "Deselect All" : "Select All"}
                  </Button>
                </div>

                {vehicles.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <p className="text-gray-600 text-sm">No vehicles available. Add vehicles to your fleet first.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                    {vehicles.map(vehicle => (
                      <Card 
                        key={vehicle.id}
                        className={`cursor-pointer transition-all ${
                          selectedVehicles.includes(vehicle.id)
                            ? 'border-teal-500 bg-teal-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handleVehicleToggle(vehicle.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <Checkbox
                              checked={selectedVehicles.includes(vehicle.id)}
                              onCheckedChange={() => handleVehicleToggle(vehicle.id)}
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <h4 className="text-sm font-semibold text-gray-900">{vehicle.name}</h4>
                              <p className="text-xs text-gray-600 mt-1">Plate: {vehicle.plate}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  vehicle.status === 'active'
                                    ? 'bg-green-100 text-green-700'
                                    : vehicle.status === 'maintenance'
                                    ? 'bg-orange-100 text-orange-700'
                                    : 'bg-gray-100 text-gray-700'
                                }`}>
                                  {vehicle.status}
                                </span>
                                <span className="text-xs text-gray-500">{vehicle.mileage} km</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Services Selection */}
              <TabsContent value="services" className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Select Services</h3>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {categories.map(category => {
                    const categoryServices = availableServices.filter(s => s.category === category)
                    const isExpanded = expandedCategory === category

                    return (
                      <Card key={category} className="bg-white border-gray-200">
                        <CardHeader 
                          className="cursor-pointer hover:bg-gray-50 transition-colors p-4"
                          onClick={() => setExpandedCategory(isExpanded ? null : category)}
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-semibold text-gray-900">{category}</h4>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500">
                                {categoryServices.filter(s => selectedServices.includes(s.id)).length} / {categoryServices.length} selected
                              </span>
                              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                            </div>
                          </div>
                        </CardHeader>

                        {isExpanded && (
                          <CardContent className="pt-0 pb-4 px-4 space-y-2">
                            {categoryServices.map(service => (
                              <div
                                key={service.id}
                                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                                  selectedServices.includes(service.id)
                                    ? 'border-teal-500 bg-teal-50'
                                    : 'border-gray-200 hover:border-gray-300'
                                }`}
                                onClick={() => handleServiceToggle(service.id)}
                              >
                                <div className="flex items-start gap-3">
                                  <Checkbox
                                    checked={selectedServices.includes(service.id)}
                                    onCheckedChange={() => handleServiceToggle(service.id)}
                                    className="mt-1"
                                  />
                                  <div className="flex-1">
                                    <div className="flex items-start justify-between">
                                      <div>
                                        <h5 className="text-sm font-medium text-gray-900">{service.name}</h5>
                                        <p className="text-xs text-gray-600 mt-1">{service.description}</p>
                                      </div>
                                      <span className="text-sm font-semibold text-teal-600 ml-4">
                                        ${service.basePrice}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </CardContent>
                        )}
                      </Card>
                    )
                  })}
                </div>
              </TabsContent>

              {/* Review & Submit */}
              <TabsContent value="review" className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Selected Vehicles ({selectedVehicles.length})</h3>
                    {selectedVehicles.length === 0 ? (
                      <p className="text-sm text-gray-500">No vehicles selected</p>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {selectedVehicles.map(vId => {
                          const vehicle = vehicles.find(v => v.id === vId)
                          return vehicle ? (
                            <div key={vId} className="text-xs bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                              <span className="font-medium">{vehicle.name}</span>
                              <span className="text-gray-500 ml-2">({vehicle.plate})</span>
                            </div>
                          ) : null
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Selected Services ({selectedServices.length})</h3>
                    {selectedServices.length === 0 ? (
                      <p className="text-sm text-gray-500">No services selected</p>
                    ) : (
                      <div className="space-y-2">
                        {selectedServices.map(sId => {
                          const service = availableServices.find(s => s.id === sId)
                          return service ? (
                            <div key={sId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                              <div>
                                <p className="text-sm font-medium text-gray-900">{service.name}</p>
                                <p className="text-xs text-gray-600">{service.description}</p>
                              </div>
                              <span className="text-sm font-semibold text-gray-900">${service.basePrice}</span>
                            </div>
                          ) : null
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="notes" className="text-sm font-semibold text-gray-900 block mb-2">
                      Additional Notes (Optional)
                    </label>
                    <textarea
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add any special requirements, preferred dates, or additional information..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                      rows={4}
                    />
                  </div>

                  <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-teal-900">Quote Summary</p>
                        <p className="text-xs text-teal-700 mt-1">
                          {selectedVehicles.length} vehicle(s) × {selectedServices.length} service(s)
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-teal-700">Estimated Total</p>
                        <p className="text-2xl font-bold text-teal-900">${calculateTotal().toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setShowNewQuote(false)}
                      className="flex-1 border-gray-300 text-sm font-medium"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSubmitQuote}
                      disabled={selectedVehicles.length === 0 || selectedServices.length === 0}
                      className="flex-1 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium disabled:opacity-50"
                    >
                      <Send size={16} className="mr-2" />
                      Submit Quote Request
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Quotes List */}
      <Card className="bg-white border-gray-200">
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="text-base font-semibold text-gray-900">Quote Requests</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {quotes.length === 0 ? (
            <div className="text-center py-12">
              <FileText size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-900 font-medium mb-2">No quote requests yet</p>
              <p className="text-sm text-gray-500">Create your first quote request to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {quotes.map(quote => (
                <Card key={quote.id} className="border-gray-200 hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="mt-1">
                          {getStatusIcon(quote.status)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-base font-semibold text-gray-900">{quote.id}</h3>
                            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getStatusColor(quote.status)}`}>
                              {quote.status}
                            </span>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-4 text-xs text-gray-600">
                              <span className="flex items-center gap-1">
                                <Calendar size={12} />
                                Created: {quote.createdAt}
                              </span>
                              <span>Valid until: {quote.validUntil}</span>
                              {quote.responseDate && (
                                <span>Responded: {quote.responseDate}</span>
                              )}
                            </div>

                            <p className="text-sm text-gray-700">{quote.notes}</p>

                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs text-gray-500">
                                {quote.vehicleIds.length || quote.services.length} vehicle(s)
                              </span>
                              <span className="text-gray-300">•</span>
                              <span className="text-xs text-gray-500">
                                {quote.services.length} service(s)
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-gray-600 mb-1">Total Amount</p>
                        <p className="text-xl font-bold text-gray-900">${quote.totalAmount.toLocaleString()}</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-2 text-xs"
                        >
                          <Download size={12} className="mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
