import mongoose from "mongoose"

const serviceRequestSchema = new mongoose.Schema(
  {
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    serviceType: {
      type: String,
      required: [true, "Service type is required"],
      enum: [
        "Battery Health Check",
        "Charging System Service",
        "Battery Replacement",
        "Electric Motor Inspection",
        "Cooling System Service",
        "Brake Regeneration Service",
        "Tire Replacement",
        "Software/Firmware Update",
        "Charging Port Repair",
        "High Voltage System Check",
        "General EV Maintenance",
        "Accident Repair",
      ],
    },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed", "cancelled"],
      default: "pending",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    scheduledDate: Date,
    completedDate: Date,
    estimatedCost: Number,
    actualCost: Number,
    technician: String,
    notes: String,
  },
  {
    timestamps: true,
  }
)

serviceRequestSchema.index({ vehicleId: 1 })
serviceRequestSchema.index({ userId: 1 })
serviceRequestSchema.index({ status: 1 })
serviceRequestSchema.index({ createdAt: -1 })

export default mongoose.models.ServiceRequest ||
  mongoose.model("ServiceRequest", serviceRequestSchema)
