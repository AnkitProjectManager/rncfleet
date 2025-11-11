/**
 * Database Seeding Script
 * Creates initial admin user and sample data
 * Run with: npm run seed
 */

import dbConnect from "@/lib/mongodb"
import User from "@/models/User"
import Vehicle from "@/models/Vehicle"
import ServiceRequest from "@/models/ServiceRequest"
import bcrypt from "bcryptjs"

async function seed() {
  try {
    await dbConnect()
    console.log("✅ Connected to MongoDB")

    // Clear existing data (optional - comment out for production)
    // await User.deleteMany({})
    // await Vehicle.deleteMany({})
    // await ServiceRequest.deleteMany({})
    // console.log("🗑️  Cleared existing data")

    // Create admin user
    const adminExists = await User.findOne({ email: "admin@fleet.io" })
    
    let adminUser
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("Admin123!", 10)
      adminUser = await User.create({
        name: "System Administrator",
        email: "admin@fleet.io",
        password: hashedPassword,
        role: "admin",
        department: "IT & Operations",
        phone: "+1 (555) 000-0001",
        status: "active",
        emailVerified: true,
        permissions: [
          "manageUsers",
          "manageVehicles",
          "manageServices",
          "manageQuotations",
          "manageFleetControls",
          "viewReports",
          "manageBilling",
          "exportData",
        ],
      })
      console.log("👤 Created admin user: admin@fleet.io / Admin123!")
    } else {
      adminUser = adminExists
      console.log("👤 Admin user already exists")
    }

    // Create fleet manager user
    const managerExists = await User.findOne({ email: "manager@fleet.io" })
    
    let managerUser
    if (!managerExists) {
      const hashedPassword = await bcrypt.hash("Manager123!", 10)
      managerUser = await User.create({
        name: "Fleet Manager",
        email: "manager@fleet.io",
        password: hashedPassword,
        role: "fleet_manager",
        department: "Fleet Operations",
        phone: "+1 (555) 000-0002",
        status: "active",
        emailVerified: true,
        permissions: [
          "manageVehicles",
          "manageServices",
          "viewReports",
        ],
      })
      console.log("👤 Created fleet manager: manager@fleet.io / Manager123!")
    } else {
      managerUser = managerExists
      console.log("👤 Fleet manager already exists")
    }

    // Create sample vehicles
    const vehicleCount = await Vehicle.countDocuments()
    
    if (vehicleCount === 0) {
      const sampleVehicles = [
        {
          vin: "5YJ3E1EB4MF000001",
          licensePlate: "EV-001",
          make: "Tesla",
          model: "Model 3",
          year: 2023,
          batteryCapacity: 75,
          currentCharge: 85,
          mileage: 12500,
          status: "active",
          userId: adminUser._id,
        },
        {
          vin: "1N4AZ1CP5LC000002",
          licensePlate: "EV-002",
          make: "Nissan",
          model: "Leaf",
          year: 2022,
          batteryCapacity: 62,
          currentCharge: 45,
          mileage: 28000,
          status: "active",
          userId: managerUser._id,
        },
        {
          vin: "KMHK381CAPU000003",
          licensePlate: "EV-003",
          make: "Hyundai",
          model: "Kona Electric",
          year: 2024,
          batteryCapacity: 64,
          currentCharge: 92,
          mileage: 5200,
          status: "charging",
          userId: adminUser._id,
        },
      ]

      await Vehicle.insertMany(sampleVehicles)
      console.log("🚗 Created 3 sample vehicles")

      // Create sample service requests
      const vehicles = await Vehicle.find()
      
      const sampleRequests = [
        {
          vehicleId: vehicles[0]._id,
          userId: adminUser._id,
          serviceType: "Battery Health Check",
          description: "Routine battery health inspection",
          priority: "medium",
          status: "pending",
          scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
          estimatedCost: 150,
        },
        {
          vehicleId: vehicles[1]._id,
          userId: managerUser._id,
          serviceType: "Tire Replacement",
          description: "Replace all four tires - tread wear detected",
          priority: "high",
          status: "in-progress",
          scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
          estimatedCost: 800,
        },
        {
          vehicleId: vehicles[2]._id,
          userId: adminUser._id,
          serviceType: "Software Update",
          description: "Install latest firmware update",
          priority: "low",
          status: "completed",
          scheduledDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
          completedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
          estimatedCost: 0,
          actualCost: 0,
        },
      ]

      await ServiceRequest.insertMany(sampleRequests)
      console.log("🔧 Created 3 sample service requests")
    } else {
      console.log("🚗 Vehicles already exist, skipping sample data")
    }

    console.log("\n✨ Database seeding completed successfully!\n")
    console.log("Login credentials:")
    console.log("  Admin: admin@fleet.io / Admin123!")
    console.log("  Manager: manager@fleet.io / Manager123!\n")

    process.exit(0)
  } catch (error) {
    console.error("❌ Seeding failed:", error)
    process.exit(1)
  }
}

seed()
