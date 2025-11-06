// routes/applicationRoutes.js
import express from "express";
import Application from "../models/Application.js";
import Job from "../models/jobModel.js";
import auth from "../middleware/auth.js"; // JWT Middleware
import Notification from "../models/Notification.js";
import { sendNotification } from "../server.js";

const router = express.Router();

// APPLY TO A JOB
router.post("/:jobId", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const jobId = req.params.jobId;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    // Check if user already applied
    const existing = await Application.findOne({ userId, jobId });
    if (existing)
      return res
        .status(400)
        .json({ message: "You have already applied to this job" });

    // Create application
    const application = new Application({
      userId,
      jobId,
      resumeUrl: req.body.resume,
      coverLetterUrl: req.body.coverletter,
    });

    await application.save();

    const notif = await Notification.create({
      userId: job.postedBy, // employer id
      title:`New Application`,
      body: `New application received for ${job.title}`,
    });

    // Real-time notify employer
    sendNotification(job.postedBy, notif);

    res.status(201).json({ message: "Application submitted", application });
  } catch (error) {
    console.error("Apply Job Error:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

// GET USER APPLICATIONS
router.get("/my-applications", auth, async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.userId })
    .populate("jobId", "title company location salary logo") // populate job info
    .sort({ appliedOn: -1 }); // newest first
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// GET EMPLOYER APPLICATIONS
router.get("/employer/applications", auth, async (req, res) => {
  try {
    // Find jobs posted by this employer
    const jobs = await Job.find({ postedBy: req.userId }).select("_id title company");
    const jobIds = jobs.map(j => j._id);

    const applications = await Application.find({ jobId: { $in: jobIds } })
      .populate("userId", "name email")
      .populate("jobId", "title company salary type");

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// EDIT RESUME
router.put("/edit-resume/:applicationId", auth, async (req, res) => {
  try {
    const { resumeUrl } = req.body;
    if (!resumeUrl) return res.status(400).json({ message: "resumeUrl is required" });

    const app = await Application.findById(req.params.applicationId);
    if (!app) return res.status(404).json({ message: "Application not found" });

    if (app.userId.toString() !== req.userId.toString())
      return res.status(403).json({ message: "Not allowed" });

    app.resumeUrl = resumeUrl;
    await app.save();

    res.json({ message: "Resume updated", app });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// UPDATE APPLICATION STATUS
router.put("/update-status/:applicationId", auth, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["applied", "in review", "interviewed", "hired", "rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const app = await Application.findById(req.params.applicationId).populate("jobId");
    if (!app) return res.status(404).json({ message: "Application not found" });

    // ✅ FIXED HERE
    if (app.jobId.postedBy.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }

    app.status = status;
    await app.save();

    // create notification
    const notif = await Notification.create({
      userId: app.userId,
      title: `Status Update`,
      body: `Your job application for ${app.jobId.title} is now "${status}".`,
    });

    sendNotification(app.userId, notif);

    res.json({ message: "Status updated", app });
  } catch (error) {
    console.error("Update status error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});


// DELETE APPLICATION
router.delete("/:applicationId", auth, async (req, res) => {
  try {
    const app = await Application.findById(req.params.applicationId).populate("jobId");
    if (!app) return res.status(404).json({ message: "Application not found" });

    const isApplicant = app.userId.toString() === req.userId.toString();
    const isEmployer = app.jobId.postedBy.toString() === req.userId.toString();

    if (!isApplicant && !isEmployer)
      return res.status(403).json({ message: "Not allowed" });

    await app.deleteOne();
    res.json({ message: "Application deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ user });
  } catch (error) {
    console.error("GET /user/:userId error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
});

export default router;
