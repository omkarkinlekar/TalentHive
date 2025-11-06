import mongoose from "mongoose";

const EmployerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  companyName: { type: String, required: true },
  companyDescription: { type: String, required: true },
  website: { type: String, required: true },
  contactNumber: { type: String, required: true },
  location: { type: String, required: true },
  jobsPosted: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }], // optional array
});

export default mongoose.model("Employer", EmployerSchema);
