import mongoose from "mongoose";

const JobSeekerSchema = new mongoose.Schema({
  userId: {type: mongoose.Schema.Types.ObjectId,ref: "User",required: true,},
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  bio: { type: String },
  skills: {type: [String], required: true},
  contactNo: {type: String, required: true},
  resume: { type: String ,required:true}, // file URL or path
  profilePicture: { type: String ,required:true},
  location: { type: String ,required:true},
  education: { type: String ,required:true},
  experience: { type: String },
});

export default mongoose.model("JobSeekers", JobSeekerSchema);
