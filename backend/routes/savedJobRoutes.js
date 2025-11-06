// routes/savedJobRoutes.js
import express from "express";
import {
  saveJob,
  unsaveJob,
  getSavedJobs,
  checkSavedStatus,
} from "../controllers/savedJobController.js";

const router = express.Router();

router.post("/save", saveJob); // Save a job
router.delete("/unsave/:jobId/:userId", unsaveJob); // Unsave a job
router.get("/:userId", getSavedJobs); // Get all saved jobs for a user
router.get("/check/:jobId/:userId", checkSavedStatus); // Check if a job is saved

export default router;
