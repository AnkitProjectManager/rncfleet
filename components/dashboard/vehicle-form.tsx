"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useStore } from "@/lib/store"
import { Upload, X, Download } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface VehicleFormProps {
  onClose: () => void
}

export function VehicleForm({ onClose }: VehicleFormProps) {
  const [vin, setVin] = useState("")
  const [plate, setPlate] = useState("")
  const [year, setYear] = useState("")
  const [status, setStatus] = useState<"active" | "inactive" | "maintenance">("active")
  const [make, setMake] = useState("")
  const [model, setModel] = useState("")
  const [notes, setNotes] = useState("")
  const [error, setError] = useState("")
  const [bulkFile, setBulkFile] = useState<File | null>(null)
  const [bulkError, setBulkError] = useState("")
  const [bulkSuccess, setBulkSuccess] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const addVehicle = useStore((state) => state.addVehicle)

  const validateVIN = (vin: string): boolean => {
    // Basic VIN validation: 17 characters, alphanumeric (excluding I, O, Q)
    const vinRegex = /^[A-HJ-NPR-Z0-9]{17}$/
    return vinRegex.test(vin)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!vin || !plate || !year || !make || !model) {
      setError("Please fill in all required fields")
      return
    }

    if (!validateVIN(vin.toUpperCase())) {
      setError("Invalid VIN format. Must be 17 characters (A-Z, 0-9, excluding I, O, Q)")
      return
    }

    const yearNum = Number.parseInt(year, 10)
    const currentYear = new Date().getFullYear()
    
    if (isNaN(yearNum) || yearNum < 1900 || yearNum > currentYear + 1) {
      setError(`Year must be between 1900 and ${currentYear + 1}`)
      return
    }

    addVehicle({
      id: crypto.randomUUID(),
      name: `${make.trim()} ${model.trim()} (${year})`,
      plate: plate.trim().toUpperCase(),
      status,
      mileage: 0,
      fuelLevel: 100,
      lastService: new Date().toISOString().split("T")[0],
    })

    onClose()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const fileExtension = file.name.split('.').pop()?.toLowerCase()
      if (fileExtension === 'csv' || fileExtension === 'xlsx' || fileExtension === 'xls') {
        setBulkFile(file)
        setBulkError("")
      } else {
        setBulkError("Please upload a CSV or XLSX file")
        setBulkFile(null)
      }
    }
  }

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    setBulkError("")
    setBulkSuccess("")

    if (!bulkFile) {
      setBulkError("Please select a file to upload")
      return
    }

    try {
      const fileExtension = bulkFile.name.split('.').pop()?.toLowerCase()
      
      if (fileExtension === 'csv') {
        const text = await bulkFile.text()
        const lines = text.split('\n').filter(line => line.trim())
        
        if (lines.length < 2) {
          setBulkError("CSV file is empty or has no data rows")
          return
        }

        // Parse CSV (simple parsing, assuming comma-separated values)
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
        const requiredHeaders = ['vin', 'plate', 'year', 'make', 'model']
        
        const missingHeaders = requiredHeaders.filter(h => !headers.includes(h))
        if (missingHeaders.length > 0) {
          setBulkError(`Missing required columns: ${missingHeaders.join(', ')}`)
          return
        }

        let successCount = 0
        let errorCount = 0

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim())
          const row: any = {}
          headers.forEach((header, index) => {
            row[header] = values[index] || ''
          })

          if (row.vin && row.plate && row.year && row.make && row.model) {
            if (validateVIN(row.vin.toUpperCase())) {
              addVehicle({
                id: crypto.randomUUID(),
                name: `${row.make} ${row.model} (${row.year})`,
                plate: row.plate.toUpperCase(),
                status: (row.status?.toLowerCase() === 'active' || row.status?.toLowerCase() === 'inactive' || row.status?.toLowerCase() === 'maintenance') 
                  ? row.status.toLowerCase() as "active" | "inactive" | "maintenance"
                  : 'active',
                mileage: 0,
                fuelLevel: 100,
                lastService: new Date().toISOString().split("T")[0],
              })
              successCount++
            } else {
              errorCount++
            }
          } else {
            errorCount++
          }
        }

        setBulkSuccess(`Successfully imported ${successCount} vehicle(s)${errorCount > 0 ? `. ${errorCount} row(s) had errors and were skipped.` : ''}`)
        setBulkFile(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
        
        if (successCount > 0) {
          setTimeout(() => onClose(), 2000)
        }
      } else {
        setBulkError("XLSX parsing requires additional libraries. Please use CSV format for now.")
      }
    } catch (err) {
      setBulkError("Error processing file. Please check the format and try again.")
    }
  }

  const clearFile = () => {
    setBulkFile(null)
    setBulkError("")
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <Card className="bg-white border-gray-200 shadow-sm max-w-2xl mx-auto">
      <CardHeader className="border-b border-gray-100">
        <CardTitle className="text-lg font-semibold text-gray-900">Add New Electric Vehicle</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <Tabs defaultValue="single" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="single" className="text-sm">Single EV</TabsTrigger>
            <TabsTrigger value="bulk" className="text-sm">Bulk Upload</TabsTrigger>
          </TabsList>

          <TabsContent value="single">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="vin" className="text-sm font-medium text-gray-700">
                  VIN <span className="text-red-500">*</span>
                </label>
                <Input
                  id="vin"
                  placeholder="1HGBH41JXMN109186"
                  value={vin}
                  onChange={(e) => setVin(e.target.value)}
                  maxLength={17}
                  className="mt-1 bg-white border-gray-300 text-gray-900 text-sm focus:border-teal-500 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="plate" className="text-sm font-medium text-gray-700">
                    License Plate <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="plate"
                    placeholder="ABC123"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value)}
                    className="mt-1 bg-white border-gray-300 text-gray-900 text-sm focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="year" className="text-sm font-medium text-gray-700">
                    Year <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="year"
                    type="number"
                    placeholder="2025"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="mt-1 bg-white border-gray-300 text-gray-900 text-sm focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="status" className="text-sm font-medium text-gray-700">
                  Status
                </label>
                <Select value={status} onValueChange={(value) => setStatus(value as any)}>
                  <SelectTrigger className="mt-1 bg-white border-gray-300 text-gray-900 text-sm focus:border-teal-500 focus:ring-teal-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="make" className="text-sm font-medium text-gray-700">
                    Make <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="make"
                    placeholder="Toyota"
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    className="mt-1 bg-white border-gray-300 text-gray-900 text-sm focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label htmlFor="model" className="text-sm font-medium text-gray-700">
                    Model <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="model"
                    placeholder="Camry"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="mt-1 bg-white border-gray-300 text-gray-900 text-sm focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="notes" className="text-sm font-medium text-gray-700">
                  Notes
                </label>
                <textarea
                  id="notes"
                  placeholder="Battery capacity, range, charging specifications..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-white border border-gray-300 rounded-md text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  rows={3}
                />
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}

              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={onClose} className="flex-1 border-gray-300 hover:bg-gray-50 text-sm font-medium">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium">
                  Add EV
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="bulk">
            <form onSubmit={handleBulkUpload} className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-teal-500 transition-colors">
                <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <div className="space-y-2">
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <span className="text-sm font-medium text-teal-600 hover:text-teal-700">
                      Click to upload
                    </span>
                    <span className="text-sm text-gray-600"> or drag and drop</span>
                  </label>
                  <p className="text-xs text-gray-500">CSV or XLSX files only</p>
                  <input
                    ref={fileInputRef}
                    id="file-upload"
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </div>

              {bulkFile && (
                <div className="flex items-center justify-between p-3 bg-teal-50 border border-teal-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Upload size={16} className="text-teal-600" />
                    <span className="text-sm font-medium text-gray-900">{bulkFile.name}</span>
                    <span className="text-xs text-gray-500">({(bulkFile.size / 1024).toFixed(1)} KB)</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={clearFile}
                    className="h-6 w-6 p-0 hover:bg-teal-100"
                  >
                    <X size={14} />
                  </Button>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-sm font-semibold text-blue-900">CSV Format Requirements:</h4>
                  <a
                    href="/vehicle-upload-template.csv"
                    download
                    className="flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-teal-700"
                  >
                    <Download size={14} />
                    Download Template
                  </a>
                </div>
                <p className="text-xs text-blue-800 mb-2">Your CSV file must include these columns:</p>
                <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
                  <li><strong>vin</strong> - Vehicle Identification Number (17 characters)</li>
                  <li><strong>plate</strong> - License plate number</li>
                  <li><strong>year</strong> - Manufacturing year</li>
                  <li><strong>make</strong> - EV manufacturer (e.g., Tesla, Rivian, BYD)</li>
                  <li><strong>model</strong> - EV model (e.g., Model 3, R1T, Atto 3)</li>
                  <li><strong>status</strong> - Optional: active, inactive, or maintenance (default: active)</li>
                </ul>
                <p className="text-xs text-blue-700 mt-2">
                  Example: <code className="bg-blue-100 px-1 rounded">vin,plate,year,make,model,status</code>
                </p>
              </div>

              {bulkError && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{bulkError}</p>}
              {bulkSuccess && <p className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2">{bulkSuccess}</p>}

              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={onClose} className="flex-1 border-gray-300 hover:bg-gray-50 text-sm font-medium">
                  Cancel
                </Button>
                <Button type="submit" disabled={!bulkFile} className="flex-1 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                  Upload EVs
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
