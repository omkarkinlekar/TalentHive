import express from "express";
import Employer from "../models/EmployerModel.js";

const router = express.Router();

import Job from "../models/jobModel.js";

router.post("/", async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    // Find all jobs posted by this employer
    const jobs = await Job.find({ postedBy: userId }).select("_id");

    // Create new employer profile and attach jobs
    const employer = new Employer({
      ...req.body,
      jobsPosted: jobs.map((job) => job._id),
    });

    await employer.save();

    res.status(201).json(employer);
  } catch (err) {
    console.error("Error creating employer:", err);
    res.status(500).json({ message: "Failed to create employer profile" });
  }
});

// ✅ Get Employer profile by userId
// routes/employerRoutes.js
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const employer = await Employer.findOne({ userId }).populate("jobsPosted");
    if (!employer) return res.status(404).json({ message: "Employer not found" });
    res.json(employer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching employer profile" });
  }
});


// ✅ Update Employer profile
router.put("/:userId", async (req, res) => {
  try {
    const updated = await Employer.findOneAndUpdate(
      { userId: req.params.userId },
      req.body,
      { new: true, upsert: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
