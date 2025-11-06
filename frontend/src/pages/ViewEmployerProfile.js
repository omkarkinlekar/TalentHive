import React, { useEffect, useState } from "react";
import { useParams, useNavigate} from "react-router-dom";
import Sidebar from "../layout/Sidebar";
import Topbar from "../layout/Topbar";
import Footer from "../components/Footer";
import "../layout/dashboard.css";
import { getEmployerProfile } from "../api/EmployerApi";

function ViewEmployerProfile() {
  const { id } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [employer, setEmployer] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
  const role = savedData?.role;
  const navigate = useNavigate();

  const getJobsByIds = async (jobIds) => {
    try {
        const response = await fetch("/api/jobs/byIds", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ jobIds }),
        });

        if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (err) {
        console.error("Error fetching jobs:", err);
        return [];
    }
  };

  useEffect(() => {
    const fetchEmployerAndJobs = async () => {
        try {
        const data = await getEmployerProfile(id);
        let employerData = { ...data }; // copy employer

        if (data?.jobsPosted?.length > 0) {
            const jobData = await getJobsByIds(data.jobsPosted);
            setJobs(jobData);

            // 🟢 If any job has a logo, use it as company logo
            const logoFromJob = jobData.find((job) => job.logo)?.logo;
            if (logoFromJob) {
            employerData.logo = logoFromJob;
            }
        }
        if (employerData.profilePic || employerData.logo) {
            const storedData = JSON.parse(sessionStorage.getItem("loginData")) || {};
            const updatedData = {
            ...storedData,
            profilePic: employerData.profilePic || employerData.logo,
            };
            sessionStorage.setItem("loginData", JSON.stringify(updatedData));
        }
        setEmployer(employerData);
        } catch (err) {
        console.error("Error loading employer:", err);
        } finally {
        setLoading(false);
        }
    };

    fetchEmployerAndJobs();
    }, [id]);


  if (loading)
    return <div className="dashboard-root">Loading employer profile...</div>;

  if (!employer || employer.message) {
    return (
      <div className="dashboard-root">
        <p style={{ color: "black", textAlign: "center", padding: "50px" }}>
          ❌ Employer profile not found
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
              maxWidth: "800px",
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
                {role === "Employer" ? "My Profile" : "Employer Profile"}
              </h2>

              {/* Edit button - top-right corner */}
              <button
                onClick={() => navigate("/employer-profile")}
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
              src={employer.logo || "/default-company.png"}
              alt="Company Logo"
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "16px",
                objectFit: "cover",
                marginBottom: "15px",
                backgroundColor: "#0f172a",
              }}
            />

            <h2>{employer.companyName}</h2>
            <p style={{ display: "flex",justifyContent: "center",alignItems: "center",}} >
              <a
                href={employer.website?.startsWith("http") ? employer.website : `https://${employer.website}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#94a3b8", textDecoration: "none", display: "flex", alignItems: "center", gap: "6px" }}
              >
                🌐 {employer.website}
              </a>
            </p>

            <hr style={{ margin: "20px 0", borderColor: "#334155" }} />

            <div style={{ textAlign: "left", marginTop: "20px" }}>
              <p><strong>🏢 Company Description:</strong> {employer.companyDescription || "Not provided"}</p>
              <p><strong>📍 Location:</strong> {employer.location || "Not provided"}</p>
              <p><strong>📞 Contact:</strong> {employer.contactNumber || "Not provided"}</p>
            </div>

            {/* Jobs Posted Section */}
            <hr style={{ margin: "30px 0", borderColor: "#334155" }} />
            <h3 style={{ marginBottom: "15px" }}>🗂️ Jobs Posted</h3>

            {jobs.length > 0 ? (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
                  gap: "20px",
                }}
              >
                {jobs.map((job, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: "#0f172a",
                      padding: "15px",
                      borderRadius: "10px",
                      textAlign: "left",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                      transition: "transform 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "scale(1.03)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "scale(1.0)")
                    }
                  >
                    <img
                      src={job.logo || "/default-job.png"}
                      alt="Job Logo"
                      style={{
                        width: "100%",
                        height: "140px",
                        borderRadius: "8px",
                        objectFit: "contain", // show the full image
                        marginBottom: "10px",
                    }}
                    />
                    <h4 style={{ color: "#3b82f6", marginBottom: "8px" }}>
                      {job.title || "Untitled Job"}
                    </h4>
                    <p style={{ color: "#cbd5e1", marginBottom: "6px" }}>
                      <strong>📍</strong> {job.location || "N/A"}
                    </p>
                    <p style={{ color: "#94a3b8", fontSize: "14px" }}>
                      {job.description
                        ? job.description.slice(0, 80) + "..."
                        : "No description available"}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "#94a3b8" }}>No jobs posted yet.</p>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}

export default ViewEmployerProfile;
