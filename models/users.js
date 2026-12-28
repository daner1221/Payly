import mongoose from "mongoose";
const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    image: { type: String },
    emailVerified: { type: Date },
    phone: { type: String, default: "" },
    bio: { type: String, default: "" },
    walletBalance: { type: Number, default: 0 },
    password: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.Users || model("Users", userSchema); 