import React, { useEffect, useState } from "react";
import {
  getUserProfile,
  updateUserProfile,
  createUserProfile,
  getUserInfo,
} from "../api/JobSeekersApi";
import { uploadImage } from "../api/uploadApi";
import Sidebar from "../layout/Sidebar";
import Topbar from "../layout/Topbar";
import Footer from "../components/Footer";
import "../layout/dashboard.css";
import { useNavigate } from "react-router-dom";

function JobSeekersProfile() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    bio: "",
    skills: "",
    contactNo: "",
    resume: "",
    profilePicture: "",
    location: "",
    education: "",
    experience: "",
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);

  const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
  const userId = savedData?.id;

  const navigate = useNavigate();

  // ✅ Fetch main user info + JobSeeker profile
  useEffect(() => {
    if (!userId) return;

    const fetchProfileData = async () => {
      try {
        const userData = await getUserInfo(userId);

        setUser((prev) => ({
          ...prev,
          userId,
          name: userData?.name || "",
          email: userData?.email || "",
        }));

        const profile = await getUserProfile(userId);

        if (profile && !profile.message) {
          setUser((prev) => ({
            ...prev,
            ...profile,
            skills: Array.isArray(profile.skills)
              ? profile.skills
              : profile.skills
              ? profile.skills.split(",").map((s) => s.trim())
              : [],
          }));
           // ✅ Inside fetchProfileData (after setting user)
          sessionStorage.setItem("loginData", JSON.stringify({
            ...savedData,
            name: userData?.name || "",
            email: userData?.email || "",
            profilePic: profile?.profilePicture || savedData?.profilePic || "",
          }));
          window.dispatchEvent(new Event("login-state-change"));
          setIsNewUser(false);
        } else {
          setUser((prev) => ({
            ...prev,
            userId,
            name: userData?.name || "",
            email: userData?.email || "",
            bio: "",
            skills: [],
            contactNo: "",
            resume: "",
            profilePicture: "",
            location: "",
            education: "",
            experience: "",
          }));
          setIsNewUser(true);
        }
      } catch (err) {
        console.error("Profile fetch error:", err);
        setIsNewUser(true);
      }
    };

    fetchProfileData();
  }, [userId]);

  // ✅ Input handlers
  const handleChange = (e) =>
    setUser({ ...user, [e.target.name]: e.target.value });

  // ✅ Upload profile image
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      setUser((prev) => ({ ...prev, profilePicture: url }));
    } finally {
      setUploading(false);
    }
  };

  // ✅ Upload resume
  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      setUser((prev) => ({ ...prev, resume: url }));
    } finally {
      setUploading(false);
    }
  };

  // ✅ Save or Create profile
  // ✅ Save or Create profile
const handleSave = async () => {
  // Client-side validation before saving
  const requiredFields = [
    "name",
    "email",
    "skills",
    "contactNo",
    "resume",
    "profilePicture",
    "location",
    "education",
  ];

  for (const field of requiredFields) {
    if (!user[field] || (Array.isArray(user[field]) && user[field].length === 0)) {
      alert(`⚠️ Please fill in the required field: ${field}`);
      return;
    }
  }

  try {
    if (isNewUser) {
      const newProfile = await createUserProfile({ userId, ...user });
      setUser(newProfile);
      setIsNewUser(false);
      sessionStorage.setItem("loginData", JSON.stringify({
        ...savedData,
        name: user.name,
        email: user.email,
        profilePic: user.profilePicture || "",
      }));
      window.dispatchEvent(new Event("login-state-change"));
      alert("✅ Profile created successfully!");
    } else {
      const updated = await updateUserProfile(userId, user);
      setUser(updated);
      sessionStorage.setItem("loginData", JSON.stringify({
        ...savedData,
        name: user.name,
        email: user.email,
        profilePic: user.profilePicture || "",
      }));
      window.dispatchEvent(new Event("login-state-change"));
      alert("✅ Profile updated successfully!");
      navigate(`/jobseeker-profile/${userId}`)
    }
  } catch (err) {
    console.error("Profile save error:", err);
    alert("❌ Failed to save profile. Please try again.");
  }
};

  return (
    <div
      className="dashboard-root"
      style={{ backgroundColor: "#0f172a", color: "#fff", minHeight: "100vh" }}
    >
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div
        className={`overlay ${sidebarOpen ? "visible" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />
      <div className="main-column">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        {/* Main Content */}
        <main
          className="dashboard-container"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            minHeight: "calc(100vh - 80px)", // space below topbar
            paddingTop: "40px",
            paddingBottom: "40px",
            //backgroundColor: "#0f172a",
          }}
        >
          <div
            className="profile-card"
            style={{
              backgroundColor: "#1e293b",
              padding: "30px",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "600px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              color: "#fff",
            }}
          >
            <h2 style={{ marginBottom: "20px" }}>My Profile</h2>

            {/* Profile Picture */}
            <label htmlFor="profilePicInput" required>
              <img
                src={user.profilePicture || "/default-avatar.png"}
                alt="Profile"
                className="avatar"
                style={{
                  cursor: "pointer",
                  width: "120px",
                  height: "120px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  display: "block",
                  margin: "0 auto",
                }}
              />
            </label>
            <input
              id="profilePicInput"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleImageChange}
            />
            {uploading && <p>Uploading...</p>}

            {/* Fields */}
            <input
              name="name"
              value={user.name || ""}
              onChange={handleChange}
              placeholder="Full Name"
              style={inputStyle}
              required
            />
            <input
              name="email"
              value={user.email || ""}
              onChange={handleChange}
              placeholder="Email"
              readOnly
              style={inputStyle}
              required
            />
            <input
              name="contactNo"
              value={user.contactNo || ""}
              onChange={handleChange}
              placeholder="Contact Number"
              style={inputStyle}
              required
            />
            <input
              name="location"
              value={user.location || ""}
              onChange={handleChange}
              placeholder="Location"
              style={inputStyle}
              required
            />
            <input
              name="education"
              value={user.education || ""}
              onChange={handleChange}
              placeholder="Education"
              style={inputStyle}
              required
            />
            <input
              name="skills"
              value={Array.isArray(user.skills) ? user.skills.join(", ") : user.skills || ""}
              onChange={handleChange}
              placeholder="Skills (comma separated)"
              style={inputStyle}
              required
            />
            <textarea
              name="experience"
              value={user.experience || ""}
              onChange={handleChange}
              placeholder="Experience"
              style={textAreaStyle}
            />
            <textarea
              name="bio"
              value={user.bio || ""}
              onChange={handleChange}
              placeholder="Bio"
              style={textAreaStyle}
            />

            {/* Resume Upload */}
            <div style={{ marginTop: "10px", width: "100%" }}>
              <label>Upload Resume:</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
                style={{
                  display: "block",
                  marginTop: "5px",
                  color: "#fff",
                }}
                required
              />
              {user.resume && (
                <a
                  href={user.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#3b82f6", textDecoration: "underline" }}
                >
                  View Resume
                </a>
              )}
            </div>

            {/* Save Button */}
            <button
              onClick={handleSave}
              style={{
                marginTop: "20px",
                padding: "12px 15px",
                backgroundColor: "#3b82f6",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                width: "100%",
                fontSize: "16px",
                fontWeight: "600",
              }}
            >
              {isNewUser ? "Create Profile" : "Save Changes"}
            </button>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}

// ✅ Styles
const inputStyle = {
  width: "100%",
  marginTop: "10px",
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid #334155",
  background: "#0f172a",
  color: "#fff",
};

const textAreaStyle = {
  width: "100%",
  marginTop: "10px",
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid #334155",
  background: "#0f172a",
  color: "#fff",
  minHeight: "80px",
};

export default JobSeekersProfile;
