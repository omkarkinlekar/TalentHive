import express from "express";
import Interview from "../models/interviewModel.js"; // 🟢 Import your Mongoose model

const router = express.Router();

import mongoose from "mongoose";

// 🟢 GET — Fetch interviews for a user (either employer or candidate)
router.get("/:userId", async (req, res) => {
  const { userId } = req.params;
  console.log("userId interview",userId)

  try {
    const objectId = new mongoose.Types.ObjectId(userId);

    const userInterviews = await Interview.find({
      $or: [{ employerId: objectId }, { candidateId: objectId }],
    })
    .populate("jobId", "title logo company") // 🟢 populate job logo and company
    .populate("candidateId", "fullName profilePicture")
    .exec();
    
    console.log("interview",userInterviews)
    res.json(userInterviews);
  } catch (err) {
    console.error("Error fetching interviews:", err);
    res.status(500).json({ error: "Server error" });
  }
});


// 🟢 POST — Schedule a new interview
router.post("/", async (req, res) => {
  try {
    const {
      employerId,
      candidateId,
      candidateName,
      position,
      company,
      date,
      time,
      jobId,
    } = req.body;

    if (!employerId || !candidateId || !candidateName || !position || !date || !time || !jobId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const interview = await Interview.create({
      employerId,
      candidateId,
      candidateName,
      position,
      company,
      date,
      time,
      jobId,
    });

    res.status(201).json({ success: true, interview });
  } catch (err) {
    console.error("Error scheduling interview:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// 🟠 DELETE — Remove interview by ID
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deletedInterview = await Interview.findByIdAndDelete(id);
    if (!deletedInterview) {
      return res.status(404).json({ error: "Interview not found" });
    }

    console.log("🗑️ Deleted interview:", deletedInterview);
    res.json({ success: true, message: "Interview deleted successfully" });
  } catch (err) {
    console.error("Error deleting interview:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
