"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Settings, 
  Bell, 
  MapPin, 
  Fuel, 
  Clock, 
  Users, 
  Shield,
  Zap,
  Activity,
  Save,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Mail,
  MessageSquare,
  Database
} from "lucide-react"
import { useStore } from "@/lib/store"

interface FleetSettings {
  notifications: {
    email: boolean
    sms: boolean
    push: boolean
    maintenanceAlerts: boolean
    fuelAlerts: boolean
    speedAlerts: boolean
    geofenceAlerts: boolean
  }
  maintenance: {
    autoSchedule: boolean
    reminderDays: number
    mileageInterval: number
    oilChangeInterval: number
    tireRotationInterval: number
  }
  fuel: {
    lowFuelThreshold: number
    trackConsumption: boolean
    costPerLiter: number
    alertOnLowFuel: boolean
  }
  geofencing: {
    enabled: boolean
    defaultRadius: number
    alertOnExit: boolean
    alertOnEntry: boolean
  }
  driver: {
    requireLicense: boolean
    maxSpeedLimit: number
    trackDrivingHours: boolean
    maxDailyHours: number
  }
  realtime: {
    gpsTracking: boolean
    telemetryEnabled: boolean
    updateInterval: number
    dataRetentionDays: number
  }
}

export default function FleetControlsPage() {
  const { vehicles } = useStore()
  const [settings, setSettings] = useState<FleetSettings>({
    notifications: {
      email: true,
      sms: false,
      push: true,
      maintenanceAlerts: true,
      fuelAlerts: true,
      speedAlerts: true,
      geofenceAlerts: true,
    },
    maintenance: {
      autoSchedule: true,
      reminderDays: 7,
      mileageInterval: 5000,
      oilChangeInterval: 10000,
      tireRotationInterval: 12000,
    },
    fuel: {
      lowFuelThreshold: 20,
      trackConsumption: true,
      costPerLiter: 1.5,
      alertOnLowFuel: true,
    },
    geofencing: {
      enabled: true,
      defaultRadius: 50,
      alertOnExit: true,
      alertOnEntry: false,
    },
    driver: {
      requireLicense: true,
      maxSpeedLimit: 120,
      trackDrivingHours: true,
      maxDailyHours: 10,
    },
    realtime: {
      gpsTracking: true,
      telemetryEnabled: true,
      updateInterval: 30,
      dataRetentionDays: 90,
    },
  })

  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('fleetSettings')
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
    const savedTime = localStorage.getItem('fleetSettingsLastSaved')
    if (savedTime) {
      setLastSaved(new Date(savedTime))
    }
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    setSaveSuccess(false)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Save to localStorage (in production, this would be an API call)
    localStorage.setItem('fleetSettings', JSON.stringify(settings))
    const now = new Date()
    localStorage.setItem('fleetSettingsLastSaved', now.toISOString())
    
    setLastSaved(now)
    setIsSaving(false)
    setSaveSuccess(true)
    
    setTimeout(() => setSaveSuccess(false), 3000)
  }

  const updateNotificationSetting = (key: keyof FleetSettings['notifications'], value: boolean) => {
    setSettings(prev => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: value }
    }))
  }

  const updateMaintenanceSetting = (key: keyof FleetSettings['maintenance'], value: boolean | number) => {
    setSettings(prev => ({
      ...prev,
      maintenance: { ...prev.maintenance, [key]: value }
    }))
  }

  const updateFuelSetting = (key: keyof FleetSettings['fuel'], value: boolean | number) => {
    setSettings(prev => ({
      ...prev,
      fuel: { ...prev.fuel, [key]: value }
    }))
  }

  const updateGeofencingSetting = (key: keyof FleetSettings['geofencing'], value: boolean | number) => {
    setSettings(prev => ({
      ...prev,
      geofencing: { ...prev.geofencing, [key]: value }
    }))
  }

  const updateDriverSetting = (key: keyof FleetSettings['driver'], value: boolean | number) => {
    setSettings(prev => ({
      ...prev,
      driver: { ...prev.driver, [key]: value }
    }))
  }

  const updateRealtimeSetting = (key: keyof FleetSettings['realtime'], value: boolean | number) => {
    setSettings(prev => ({
      ...prev,
      realtime: { ...prev.realtime, [key]: value }
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">EV Fleet Controls</h1>
          <p className="text-sm text-gray-600 mt-1">Configure electric vehicle fleet settings and preferences</p>
        </div>
        <div className="flex items-center gap-3">
          {lastSaved && (
            <span className="text-xs text-gray-500">
              Last saved: {lastSaved.toLocaleTimeString()}
            </span>
          )}
          <Button 
            onClick={handleSave}
            disabled={isSaving}
            className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium"
          >
            {isSaving ? (
              <>
                <RefreshCw size={16} className="mr-2 animate-spin" />
                Saving...
              </>
            ) : saveSuccess ? (
              <>
                <CheckCircle2 size={16} className="mr-2" />
                Saved!
              </>
            ) : (
              <>
                <Save size={16} className="mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Fleet Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total EVs</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{vehicles.length}</p>
              </div>
              <div className="bg-teal-100 p-3 rounded-lg">
                <Activity size={20} className="text-teal-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Active EVs</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {vehicles.filter(v => v.status === 'active').length}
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
                <p className="text-xs text-gray-600">Charging/Service</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {vehicles.filter(v => v.status === 'maintenance').length}
                </p>
              </div>
              <div className="bg-orange-100 p-3 rounded-lg">
                <AlertTriangle size={20} className="text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">GPS Tracking</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {settings.realtime.gpsTracking ? 'ON' : 'OFF'}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <MapPin size={20} className="text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="notifications" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="notifications" className="text-xs">
            <Bell size={14} className="mr-1" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="maintenance" className="text-xs">
            <Settings size={14} className="mr-1" />
            Maintenance
          </TabsTrigger>
          <TabsTrigger value="fuel" className="text-xs">
            <Fuel size={14} className="mr-1" />
            Charging
          </TabsTrigger>
          <TabsTrigger value="geofencing" className="text-xs">
            <MapPin size={14} className="mr-1" />
            Geofencing
          </TabsTrigger>
          <TabsTrigger value="driver" className="text-xs">
            <Users size={14} className="mr-1" />
            Driver
          </TabsTrigger>
          <TabsTrigger value="realtime" className="text-xs">
            <Zap size={14} className="mr-1" />
            Real-time
          </TabsTrigger>
        </TabsList>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4">
          <Card className="bg-white border-gray-200">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-gray-900">Notification Channels</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-gray-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Email Notifications</p>
                    <p className="text-xs text-gray-500">Receive alerts via email</p>
                  </div>
                </div>
                <Switch
                  checked={settings.notifications.email}
                  onCheckedChange={(checked) => updateNotificationSetting('email', checked)}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <MessageSquare size={18} className="text-gray-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">SMS Notifications</p>
                    <p className="text-xs text-gray-500">Receive alerts via text message</p>
                  </div>
                </div>
                <Switch
                  checked={settings.notifications.sms}
                  onCheckedChange={(checked) => updateNotificationSetting('sms', checked)}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <Bell size={18} className="text-gray-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Push Notifications</p>
                    <p className="text-xs text-gray-500">Receive in-app push notifications</p>
                  </div>
                </div>
                <Switch
                  checked={settings.notifications.push}
                  onCheckedChange={(checked) => updateNotificationSetting('push', checked)}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-200">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-gray-900">Alert Types</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Maintenance Alerts</p>
                  <p className="text-xs text-gray-500">Get notified about upcoming maintenance</p>
                </div>
                <Switch
                  checked={settings.notifications.maintenanceAlerts}
                  onCheckedChange={(checked) => updateNotificationSetting('maintenanceAlerts', checked)}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Charging Alerts</p>
                  <p className="text-xs text-gray-500">Alert when battery level is low</p>
                </div>
                <Switch
                  checked={settings.notifications.fuelAlerts}
                  onCheckedChange={(checked) => updateNotificationSetting('fuelAlerts', checked)}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Speed Alerts</p>
                  <p className="text-xs text-gray-500">Alert when speed limit is exceeded</p>
                </div>
                <Switch
                  checked={settings.notifications.speedAlerts}
                  onCheckedChange={(checked) => updateNotificationSetting('speedAlerts', checked)}
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-gray-900">Geofence Alerts</p>
                  <p className="text-xs text-gray-500">Alert on geofence entry/exit</p>
                </div>
                <Switch
                  checked={settings.notifications.geofenceAlerts}
                  onCheckedChange={(checked) => updateNotificationSetting('geofenceAlerts', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Maintenance Tab */}
        <TabsContent value="maintenance" className="space-y-4">
          <Card className="bg-white border-gray-200">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-gray-900">Maintenance Scheduling</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Auto-Schedule Maintenance</p>
                  <p className="text-xs text-gray-500">Automatically schedule based on mileage</p>
                </div>
                <Switch
                  checked={settings.maintenance.autoSchedule}
                  onCheckedChange={(checked) => updateMaintenanceSetting('autoSchedule', checked)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Reminder Days Before Due</label>
                <Input
                  type="number"
                  value={settings.maintenance.reminderDays}
                  onChange={(e) => updateMaintenanceSetting('reminderDays', parseInt(e.target.value) || 0)}
                  className="bg-white border-gray-300 text-sm"
                />
                <p className="text-xs text-gray-500">Send reminders this many days before maintenance is due</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">General Maintenance Interval (km)</label>
                <Input
                  type="number"
                  value={settings.maintenance.mileageInterval}
                  onChange={(e) => updateMaintenanceSetting('mileageInterval', parseInt(e.target.value) || 0)}
                  className="bg-white border-gray-300 text-sm"
                />
                <p className="text-xs text-gray-500">Default mileage interval for routine maintenance</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Battery Health Check Interval (km)</label>
                <Input
                  type="number"
                  value={settings.maintenance.oilChangeInterval}
                  onChange={(e) => updateMaintenanceSetting('oilChangeInterval', parseInt(e.target.value) || 0)}
                  className="bg-white border-gray-300 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Brake System Check Interval (km)</label>
                <Input
                  type="number"
                  value={settings.maintenance.tireRotationInterval}
                  onChange={(e) => updateMaintenanceSetting('tireRotationInterval', parseInt(e.target.value) || 0)}
                  className="bg-white border-gray-300 text-sm"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fuel Tab */}
        <TabsContent value="fuel" className="space-y-4">
          <Card className="bg-white border-gray-200">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-gray-900">Charging Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Track Battery Usage</p>
                  <p className="text-xs text-gray-500">Monitor battery consumption across fleet</p>
                </div>
                <Switch
                  checked={settings.fuel.trackConsumption}
                  onCheckedChange={(checked) => updateFuelSetting('trackConsumption', checked)}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Low Battery Alerts</p>
                  <p className="text-xs text-gray-500">Alert when battery drops below threshold</p>
                </div>
                <Switch
                  checked={settings.fuel.alertOnLowFuel}
                  onCheckedChange={(checked) => updateFuelSetting('alertOnLowFuel', checked)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Low Battery Threshold (%)</label>
                <Input
                  type="number"
                  value={settings.fuel.lowFuelThreshold}
                  onChange={(e) => updateFuelSetting('lowFuelThreshold', parseInt(e.target.value) || 0)}
                  className="bg-white border-gray-300 text-sm"
                  min="0"
                  max="100"
                />
                <p className="text-xs text-gray-500">Alert when battery level drops below this percentage</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Average Charging Cost ($ per kWh)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={settings.fuel.costPerLiter}
                  onChange={(e) => updateFuelSetting('costPerLiter', parseFloat(e.target.value) || 0)}
                  className="bg-white border-gray-300 text-sm"
                />
                <p className="text-xs text-gray-500">Used for charging cost calculations and reporting</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Geofencing Tab */}
        <TabsContent value="geofencing" className="space-y-4">
          <Card className="bg-white border-gray-200">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-gray-900">Geofencing Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Enable Geofencing</p>
                  <p className="text-xs text-gray-500">Track vehicles entering/exiting zones</p>
                </div>
                <Switch
                  checked={settings.geofencing.enabled}
                  onCheckedChange={(checked) => updateGeofencingSetting('enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Alert on Zone Exit</p>
                  <p className="text-xs text-gray-500">Notify when vehicle leaves a zone</p>
                </div>
                <Switch
                  checked={settings.geofencing.alertOnExit}
                  onCheckedChange={(checked) => updateGeofencingSetting('alertOnExit', checked)}
                  disabled={!settings.geofencing.enabled}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Alert on Zone Entry</p>
                  <p className="text-xs text-gray-500">Notify when vehicle enters a zone</p>
                </div>
                <Switch
                  checked={settings.geofencing.alertOnEntry}
                  onCheckedChange={(checked) => updateGeofencingSetting('alertOnEntry', checked)}
                  disabled={!settings.geofencing.enabled}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Default Geofence Radius (km)</label>
                <Input
                  type="number"
                  value={settings.geofencing.defaultRadius}
                  onChange={(e) => updateGeofencingSetting('defaultRadius', parseInt(e.target.value) || 0)}
                  className="bg-white border-gray-300 text-sm"
                  disabled={!settings.geofencing.enabled}
                />
                <p className="text-xs text-gray-500">Default radius for new geofence zones</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Driver Tab */}
        <TabsContent value="driver" className="space-y-4">
          <Card className="bg-white border-gray-200">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-gray-900">Driver Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Require Valid License</p>
                  <p className="text-xs text-gray-500">Verify driver license before assignment</p>
                </div>
                <Switch
                  checked={settings.driver.requireLicense}
                  onCheckedChange={(checked) => updateDriverSetting('requireLicense', checked)}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Track Driving Hours</p>
                  <p className="text-xs text-gray-500">Monitor driver working hours</p>
                </div>
                <Switch
                  checked={settings.driver.trackDrivingHours}
                  onCheckedChange={(checked) => updateDriverSetting('trackDrivingHours', checked)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Maximum Speed Limit (km/h)</label>
                <Input
                  type="number"
                  value={settings.driver.maxSpeedLimit}
                  onChange={(e) => updateDriverSetting('maxSpeedLimit', parseInt(e.target.value) || 0)}
                  className="bg-white border-gray-300 text-sm"
                />
                <p className="text-xs text-gray-500">Alert when this speed is exceeded</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Max Daily Driving Hours</label>
                <Input
                  type="number"
                  value={settings.driver.maxDailyHours}
                  onChange={(e) => updateDriverSetting('maxDailyHours', parseInt(e.target.value) || 0)}
                  className="bg-white border-gray-300 text-sm"
                  disabled={!settings.driver.trackDrivingHours}
                />
                <p className="text-xs text-gray-500">Maximum hours a driver can work per day</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Real-time Tab */}
        <TabsContent value="realtime" className="space-y-4">
          <Card className="bg-white border-gray-200">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-gray-900">Real-time Tracking</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${settings.realtime.gpsTracking ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                  <div>
                    <p className="text-sm font-medium text-gray-900">GPS Tracking</p>
                    <p className="text-xs text-gray-500">Real-time vehicle location tracking</p>
                  </div>
                </div>
                <Switch
                  checked={settings.realtime.gpsTracking}
                  onCheckedChange={(checked) => updateRealtimeSetting('gpsTracking', checked)}
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">Telemetry Data</p>
                  <p className="text-xs text-gray-500">Collect vehicle diagnostics and performance data</p>
                </div>
                <Switch
                  checked={settings.realtime.telemetryEnabled}
                  onCheckedChange={(checked) => updateRealtimeSetting('telemetryEnabled', checked)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Update Interval (seconds)</label>
                <Select
                  value={settings.realtime.updateInterval.toString()}
                  onValueChange={(value) => updateRealtimeSetting('updateInterval', parseInt(value))}
                >
                  <SelectTrigger className="bg-white border-gray-300 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 seconds (High frequency)</SelectItem>
                    <SelectItem value="30">30 seconds (Recommended)</SelectItem>
                    <SelectItem value="60">60 seconds (Standard)</SelectItem>
                    <SelectItem value="300">5 minutes (Low frequency)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500">How often to update vehicle positions and data</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900">Data Retention (days)</label>
                <Select
                  value={settings.realtime.dataRetentionDays.toString()}
                  onValueChange={(value) => updateRealtimeSetting('dataRetentionDays', parseInt(value))}
                >
                  <SelectTrigger className="bg-white border-gray-300 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="60">60 days</SelectItem>
                    <SelectItem value="90">90 days (Recommended)</SelectItem>
                    <SelectItem value="180">180 days</SelectItem>
                    <SelectItem value="365">365 days (1 year)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500">How long to keep historical tracking data</p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <div className="flex items-start gap-3">
                  <Database size={18} className="text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-blue-900">Data Usage Estimate</p>
                    <p className="text-xs text-blue-700 mt-1">
                      With {vehicles.length} vehicles updating every {settings.realtime.updateInterval} seconds, 
                      you'll generate approximately{' '}
                      <strong>
                        {((vehicles.length * (86400 / settings.realtime.updateInterval) * 0.5) / 1024).toFixed(2)} MB
                      </strong>
                      {' '}of data per day.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
