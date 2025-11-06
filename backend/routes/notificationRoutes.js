// routes/notificationRoutes.js
import express from "express";
import Notification from "../models/Notification.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.use(auth);

/**
 * GET /api/notifications
 * Get notifications for current user
 */
router.get("/", async (req, res) => {
  try {
    const userId = req.userId;
    const notifications = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(200);
    return res.json({ notifications });
  } catch (error) {
    console.error("GET /notifications error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
});

/**
 * PUT /api/notifications/:id/read
 * Mark notification as read
 */
router.put("/:id/read", async (req, res) => {
  try {
    const userId = req.userId;
    const notifId = req.params.id;

    const n = await Notification.findOneAndUpdate({ _id: notifId, userId }, { isRead: true }, { new: true });
    if (!n) return res.status(404).json({ message: "Notification not found" });

    return res.json({ message: "Marked as read", notification: n });
  } catch (error) {
    console.error("PUT /notifications/:id/read error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
});

export default router;
