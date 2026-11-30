import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  grade: { type: String }, // Tusaale: Form 4
}, { timestamps: true });

export const Student = mongoose.model("Student", studentSchema);