import express from "express";
import JobSeeker from "../models/JobSeekersModel.js";
import User from "../models/User.js";

const router = express.Router();

// Get existing profile or send 404
router.get("/:userId", async (req, res) => {
  try {
    const jobSeeker = await JobSeeker.findOne({ userId: req.params.userId });
    console.log("from job seekers route",jobSeeker)
    if (!jobSeeker) return res.status(404).json({ message: "Profile not found" });
    res.json(jobSeeker);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new JobSeeker profile (auto-fetch user info)
router.post("/", async (req, res) => {
  try {
    const { userId, name, email, bio, skills, contactNo, resume, profilePicture, location, education, experience } = req.body;

    const existing = await JobSeeker.findOne({ userId });
    if (existing) {
      return res.status(400).json({ message: "Profile already exists" });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const newProfile = new JobSeeker({
      userId,
      name: name || user.name || user.email,
      email: email || user.email,
      bio: bio || "",
      skills: Array.isArray(skills) ? skills : (skills ? skills.split(",") : []),
      contactNo: contactNo || "",
      resume: resume || "",
      profilePicture: profilePicture || "",
      location: location || "",
      education: education || "",
      experience: experience || "",
    });

    await newProfile.save();
    res.status(201).json(newProfile);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


// Update profile
router.put("/:userId", async (req, res) => {
  try {
    const updated = await JobSeeker.findOneAndUpdate(
      { userId: req.params.userId },
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Profile not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
