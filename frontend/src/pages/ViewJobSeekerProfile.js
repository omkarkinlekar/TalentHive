import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getUserProfile } from "../api/JobSeekersApi";
import Sidebar from "../layout/Sidebar";
import Topbar from "../layout/Topbar";
import Footer from "../components/Footer";
import "../layout/dashboard.css";

function ViewJobSeekerProfile() {
  const { id } = useParams(); // 👈 from /jobseeker-profile/:id
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
  const role = savedData?.role;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getUserProfile(id);
        setProfile(data);
        if (data?.profilePicture)
        { 
            const storedData = JSON.parse(sessionStorage.getItem("loginData")) || {};
            const updatedData = {
            ...storedData,
            profilePic: data.profilePicture,
            };
            sessionStorage.setItem("loginData", JSON.stringify(updatedData));
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  if (loading) return <div className="dashboard-root">Loading profile...</div>;

  if (!profile || profile.message) {
    return (
      <div className="dashboard-root">
        <p style={{ color: "black", textAlign: "center", padding: "50px" }}>
          ❌ Profile not found
        </p>
      </div>
    );
  }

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

        <main
          className="dashboard-container"
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "40px 0",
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
              textAlign: "center",
            }}
          >
            <div
              style={{
                position: "relative",
                marginBottom: "20px",
                textAlign: "center",
              }}
            >
              {/* Centered title */}
              <h2 style={{ margin: 0 }}>
                {role === "Employer" ? "Jobseeker's Profile" : "My Profile"}
              </h2>

              {/* Edit button - top-right corner */}
              <button
                onClick={() => navigate("/jobseeker-profile")}
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  backgroundColor: "#3b82f6",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "0.9rem",
                  transition: "background-color 0.3s",
                }}
                onMouseOver={(e) => (e.target.style.backgroundColor = "#2563eb")}
                onMouseOut={(e) => (e.target.style.backgroundColor = "#3b82f6")}
              >
                ✏️ Edit
              </button>
            </div>

            <img
              src={profile.profilePicture || "/default-avatar.png"}
              alt="Profile"
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                objectFit: "cover",
                marginBottom: "15px",
              }}
            />
            <h2>{profile.name}</h2>
            <p style={{ color: "#94a3b8" }}>{profile.email}</p>

            <hr style={{ margin: "20px 0", borderColor: "#334155" }} />

            {profile.bio && <p style={{ fontStyle: "italic" }}>{profile.bio}</p>}

            <div style={{ textAlign: "left", marginTop: "20px" }}>
              <p><strong>📍 Location:</strong> {profile.location || "Not provided"}</p>
              <p><strong>🎓 Education:</strong> {profile.education || "Not provided"}</p>
              <p><strong>📞 Contact:</strong> {profile.contactNo || "Not provided"}</p>
              <p><strong>💼 Experience:</strong> {profile.experience || "Not provided"}</p>
              <p>
                <strong>🧠 Skills:</strong>{" "}
                {Array.isArray(profile.skills)
                  ? profile.skills.join(", ")
                  : profile.skills || "Not provided"}
              </p>
            </div>

            {profile.resume && (
            <div style={{ marginTop: "20px" }}>
                <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                    color: "#3b82f6",
                    fontWeight: "600",
                    textDecoration: "none", // 🔹 removed underline
                }}
                onMouseOver={(e) => (e.target.style.textDecoration = "underline")}
                onMouseOut={(e) => (e.target.style.textDecoration = "none")}
                >
                View Resume
                </a>
            </div>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}

export default ViewJobSeekerProfile;
