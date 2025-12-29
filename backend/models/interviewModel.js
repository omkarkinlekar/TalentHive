// backend/models/interviewModel.js
import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema({
  employerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  candidateName: { type: String, required: true },
  position: { type: String, required: true },
  company: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
});

const Interview = mongoose.model("Interview", interviewSchema);
export default Interview;
