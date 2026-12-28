import mongoose from "mongoose";
const { Schema, model } = mongoose;

const paymentSchema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        amount: { type: Number, required: true },
        name: { type: String, required: true },
        status: { type: String, enum: ["pending", "completed", "failed"], default: "pending" },
        message: { type: String },
        to_user: { type: String, required: true },

        oid: {
            type: String,
            required: true,
            unique: true,
        },
        razorpay_payment_id: {  
            type: String,
        },
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
            index: true,
        },



    },
    { timestamps: true }
);

export default mongoose.models.Payments || model("Payments", paymentSchema);;