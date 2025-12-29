import dotenv from "dotenv";
import jobRoutes from "./routes/jobRoutes.js";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import applyRoutes from "./routes/applicationRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import http from "http";
import { Server } from "socket.io";
import savedJobRoutes from "./routes/savedJobRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import UserJobRoutes from "./routes/JobSeekersRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import employerRoutes from "./routes/employerRoutes.js";

dotenv.config();

console.log("Mongo URI:", process.env.MONGO_URI);
const app = express();

app.use(cors());
app.use(express.json());

// ✅ Create HTTP server (instead of app.listen)
const server = http.createServer(app);

// ✅ Setup Socket.IO server
const io = new Server(server, {
  cors: { origin: "*" },
});

// ✅ Track connected users
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("register", (userId) => {
    socket.userId = userId;
    console.log("Registered user:", userId);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// ✅ Export function to send notification
export const sendNotification = (userId, notification) => {
  for (let [id, socket] of io.of("/").sockets) {
    if (socket.userId == userId.toString()) {
      socket.emit("new-notification", notification);
    }
  }
};

// ✅ MongoDB connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ Seed and Routes
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/apply",applyRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/saved", savedJobRoutes);
app.use("/api/interview", interviewRoutes);
app.use("/api/jobseeker", UserJobRoutes);
app.use("/api/employer", employerRoutes);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "uploads");

// ✅ Create uploads folder if it doesn't exist
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
  console.log("📁 Created uploads directory");
}
// serve uploads folder publicly
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
// upload route
app.use("/api/upload", uploadRoutes);

// ✅ Start server (Socket + Express together)
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

