// models/Application.js
import mongoose from "mongoose";

const ApplicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Job",
    required: true,
  },
  status: {
    type: String,
    enum: ["applied", "in review", "interviewed", "hired", "rejected"],
    default: "applied",
    required: true,
  },
  appliedOn: {
    type: Date,
    default: Date.now,
  },
  resumeUrl: {
    type: String,
    required: true,
  },
  coverLetterUrl: {
    type: String,
  },
});

export default mongoose.model("Application", ApplicationSchema);
