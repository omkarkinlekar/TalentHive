// backend/routes/jobRoutes.js
import express from "express";
import Job from "../models/jobModel.js";
import Application from "../models/Application.js";
import auth from "../middleware/auth.js"; // JWT Middleware
import Notification from "../models/Notification.js";
import { sendNotification } from "../server.js";

const router = express.Router();

// ✅ GET all jobs
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find({ isDeleted: false }); 
    res.json(jobs);
  } catch (error) {
    console.error("Error fetching jobs:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all jobs posted by an employer
router.get("/employer/:employerId", async (req, res) => {
  try {
    const { employerId } = req.params;
    console.log("employer job route",employerId)
    const jobs = await Job.find({ postedBy: employerId , isDeleted: false});
    console.log(jobs)
    res.json(jobs);
  } catch (err) {
    console.error("Error fetching employer jobs:", err);
    res.status(500).json({ message: "Server error fetching employer jobs" });
  }
});


router.post("/byIds", async (req, res) => {
  try {
    const { jobIds } = req.body;

    if (!Array.isArray(jobIds) || jobIds.length === 0) {
      return res.status(400).json({ message: "No job IDs provided" });
    }

    const jobs = await Job.find({ _id: { $in: jobIds }, isDeleted: false });
    res.json(jobs);
  } catch (error) {
    console.error("Error fetching jobs by IDs:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ CREATE a job
router.post("/", auth, async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      salary,
      description,
      type,
      experience,
      logo,
      qualification,
      responsibilities,
      DueOn,
    } = req.body;

    // Validate required fields
    if (!title || !company || !location || !salary || !description || !type || !experience || !logo || !qualification || !responsibilities || !DueOn) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newJob = new Job({
      title,
      company,
      location,
      salary,
      description,
      type,
      experience,
      logo,
      qualification,
      responsibilities,
      DueOn,
      postedBy: req.userId, // ✅ Auto fetch from JWT middleware
    });

    await newJob.save();
    res.status(201).json({ message: "Job created successfully", job: newJob });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

// ✅ DELETE a job (only by the employer who posted it)
router.delete("/:jobId", auth, async (req, res) => {
  try {
    const jobId = req.params.jobId;

    // 1️⃣ Find the job
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    // 2️⃣ Verify employer
    if (job.postedBy.toString() !== req.userId)
      return res.status(403).json({ message: "Unauthorized: you can only delete your own jobs" });

    // 3️⃣ Soft delete job
    await Job.findByIdAndUpdate(jobId, { isDeleted: true }, { new: true });

    // 4️⃣ Find all applicants for this job
    const applications = await Application.find({ jobId }).populate("userId", "name email");

    // 5️⃣ Notify each applicant that job was removed
    for (const app of applications) {
      const notif = await Notification.create({
        userId: app.userId._id,
        title: `Job Listing Removed`,
        body: `The job "${job.title}" at ${job.company} has been removed by the employer.`,
      });

      sendNotification(app.userId._id, notif);
    }

    // 6️⃣ Optional: Notify employer
    const employerNotif = await Notification.create({
      userId: req.userId,
      title: `Job Listing Removed`,
      body: `You removed the job "${job.title}" at ${job.company}"`,
    });
    sendNotification(req.userId, employerNotif);

    // 7️⃣ Respond success
    res.json({
      message: "Job Listing deleted successfully and applicants notified",
      totalApplicants: applications.length,
    });
  } catch (err) {
    console.error("Delete job error:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

router.put("/:jobId", auth, async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const updates = req.body;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.postedBy.toString() !== req.userId)
      return res.status(403).json({ message: "Unauthorized: only the employer can edit this job" });

    Object.assign(job, updates);
    await job.save();

    res.json({ message: "Job updated successfully", job });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;
