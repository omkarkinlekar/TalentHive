// backend/models/jobModel.js
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  salary: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, required: true },
  experience: { type: String, required: true },
  logo: { type: String, required: true },
  qualification: { type: String, required: true },
  responsibilities: { type: String, required: true },
  createdOn: { type: Date, default: Date.now },
  DueOn: { type: Date, required: true },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  isDeleted: { type: Boolean,default: false,},
});

const Job = mongoose.model("Job", jobSchema);

export default Job;
