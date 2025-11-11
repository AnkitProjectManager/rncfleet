import mongoose from "mongoose"

const vehicleSchema = new mongoose.Schema(
  {
    vin: {
      type: String,
      required: [true, "VIN is required"],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: 17,
      maxlength: 17,
    },
    licensePlate: {
      type: String,
      required: [true, "License plate is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    make: {
      type: String,
      required: [true, "Make is required"],
      trim: true,
    },
    model: {
      type: String,
      required: [true, "Model is required"],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, "Year is required"],
      min: 2010,
      max: new Date().getFullYear() + 1,
    },
    batteryCapacity: {
      type: Number,
      default: 100,
    },
    currentCharge: {
      type: Number,
      default: 80,
      min: 0,
      max: 100,
    },
    mileage: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "maintenance", "charging"],
      default: "active",
    },
    lastServiceDate: Date,
    nextServiceDue: Date,
    notes: String,
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

vehicleSchema.index({ vin: 1 })
vehicleSchema.index({ licensePlate: 1 })
vehicleSchema.index({ userId: 1 })
vehicleSchema.index({ status: 1 })

export default mongoose.models.Vehicle || mongoose.model("Vehicle", vehicleSchema)
