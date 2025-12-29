// controllers/savedJobController.js
import SavedJob from "../models/savedJobModel.js";
import Job from "../models/jobModel.js";
import Notification from "../models/Notification.js";
import { sendNotification } from "../server.js";

export const saveJob = async (req, res) => {
  try {
    const { userId, jobId } = req.body;

    if (!userId || !jobId)
      return res.status(400).json({ message: "Missing userId or jobId" });

    const saved = await SavedJob.create({ userId, jobId });
    res.status(201).json(saved);
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: "Job already saved" });
    res.status(500).json({ message: err.message });
  }
};

export const unsaveJob = async (req, res) => {
  try {
    const { userId, jobId } = req.params;
    await SavedJob.findOneAndDelete({ userId, jobId });
    res.json({ message: "Job unsaved" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getSavedJobs = async (req, res) => {
  try {
    const { userId } = req.params;
    const saved = await SavedJob.find({ userId }).populate("jobId");
    res.json(saved.map((item) => item.jobId));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const checkSavedStatus = async (req, res) => {
  try {
    const { userId, jobId } = req.params;
    const exists = await SavedJob.findOne({ userId, jobId });
    res.json({ saved: !!exists });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
