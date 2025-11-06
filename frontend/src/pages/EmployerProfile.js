import React, { useEffect, useState } from "react";
import {
  getEmployerProfile,
  createEmployerProfile,
  updateEmployerProfile,
  getUserInfo,
} from "../api/EmployerApi";
import Sidebar from "../layout/Sidebar";
import Topbar from "../layout/Topbar";
import Footer from "../components/Footer";
import "../layout/dashboard.css";
import { useNavigate } from "react-router-dom";

function EmployerProfile() {
  const [employer, setEmployer] = useState({
    companyName: "",
    companyDescription: "",
    website: "",
    contactNumber: "",
    location: "",
    jobsPosted: [],
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);

  const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
  const userId = savedData?.id;

  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) return;

    const fetchProfile = async () => {
      try {
        const userData = await getUserInfo(userId);
        const profile = await getEmployerProfile(userId);

        if (profile && !profile.message) {
          setEmployer({ ...profile });
          setIsNewUser(false);
        } else {
          setEmployer((prev) => ({
            ...prev,
            userId,
            companyName: "",
            companyDescription: "",
            website: "",
            contactNumber: "",
            location: "",
            jobsPosted: [],
          }));
          setIsNewUser(true);
        }
      } catch (err) {
        console.error("Error fetching employer profile:", err);
        setIsNewUser(true);
      }
    };

    fetchProfile();
  }, [userId]);

  const handleChange = (e) =>
    setEmployer({ ...employer, [e.target.name]: e.target.value });

  const handleSave = async () => {
    const requiredFields = [
      "companyName",
      "companyDescription",
      "website",
      "contactNumber",
      "location",
    ];

    for (const field of requiredFields) {
      if (!employer[field]) {
        alert(`⚠️ Please fill in: ${field}`);
        return;
      }
    }

    try {
      if (isNewUser) {
        await createEmployerProfile({ userId, ...employer });
        alert("✅ Employer profile created successfully!");
      } else {
        await updateEmployerProfile(userId, employer);
        alert("✅ Employer profile updated successfully!");
      }
      navigate(`/employer-profile/${userId}`)
    } catch (err) {
      console.error("Save error:", err);
      alert("❌ Failed to save employer profile.");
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

        <main
          className="dashboard-container"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            minHeight: "calc(100vh - 80px)",
            paddingTop: "40px",
            paddingBottom: "40px",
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
            }}
          >
            <h2 style={{ marginBottom: "20px" }}>My Profile</h2>

            <input
              name="companyName"
              value={employer.companyName}
              onChange={handleChange}
              placeholder="Company Name"
              style={inputStyle}
              required
            />
            <textarea
              name="companyDescription"
              value={employer.companyDescription}
              onChange={handleChange}
              placeholder="Company Description"
              style={textAreaStyle}
              required
            />
            <input
              name="website"
              value={employer.website}
              onChange={handleChange}
              placeholder="Company Website"
              style={inputStyle}
              required
            />
            <input
              name="contactNumber"
              value={employer.contactNumber}
              onChange={handleChange}
              placeholder="Contact Number"
              style={inputStyle}
              required
            />
            <input
              name="location"
              value={employer.location}
              onChange={handleChange}
              placeholder="Company Location"
              style={inputStyle}
              required
            />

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

export default EmployerProfile;
