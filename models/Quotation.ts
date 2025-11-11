import mongoose from "mongoose"

const quotationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    vehicles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Vehicle",
      },
    ],
    services: [
      {
        name: String,
        price: Number,
        category: String,
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "pending", "approved", "rejected"],
      default: "pending",
    },
    validUntil: Date,
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    approvedDate: Date,
    notes: String,
  },
  {
    timestamps: true,
  }
)

quotationSchema.index({ userId: 1 })
quotationSchema.index({ status: 1 })
quotationSchema.index({ createdAt: -1 })

export default mongoose.models.Quotation || mongoose.model("Quotation", quotationSchema)
