import mongoose from "mongoose";

const SplitParticipantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    username: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },
    paidAt: { type: Date, default: null },
  },
  { _id: false }
);

const SplitBillSchema = new mongoose.Schema(
  {
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    creatorUsername: { type: String, required: true },
    creatorName: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    totalAmount: { type: Number, required: true },
    perPersonAmount: { type: Number, required: true },
    participants: [SplitParticipantSchema],
  },
  { timestamps: true }
);

export default mongoose.models.SplitBill ||
  mongoose.model("SplitBill", SplitBillSchema);
