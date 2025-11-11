import mongoose from "mongoose"

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "fleet_manager"],
      default: "fleet_manager",
    },
    department: {
      type: String,
      required: true,
    },
    phone: String,
    emailVerified: {
      type: Date,
    },
    image: String,
    status: {
      type: String,
      enum: ["active", "inactive", "pending"],
      default: "active",
    },
    lastLogin: Date,
    invitedBy: String,
    notes: String,
    permissions: {
      manageUsers: { type: Boolean, default: false },
      manageVehicles: { type: Boolean, default: true },
      manageServices: { type: Boolean, default: true },
      manageQuotations: { type: Boolean, default: true },
      manageFleetControls: { type: Boolean, default: false },
      viewReports: { type: Boolean, default: true },
      manageBilling: { type: Boolean, default: false },
      exportData: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
)

userSchema.index({ email: 1 })
userSchema.index({ status: 1 })
userSchema.index({ role: 1 })

export default mongoose.models.User || mongoose.model("User", userSchema)
