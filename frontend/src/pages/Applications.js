// src/pages/Applications.js
import React, { useEffect, useState } from "react";
import Sidebar from "../layout/Sidebar";
import Topbar from "../layout/Topbar";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import "../layout/dashboard.css";
import { FaEnvelope, FaPhone } from "react-icons/fa";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
  const userId = savedData?.id;
  const role = savedData?.role || "Job Seeker";
  const isLoggedIn = savedData && savedData.email && savedData.email.trim() !== "";
  const [jobSeekerProfiles, setJobSeekerProfiles] = useState({});

  const fetchJobSeekerProfile = async (candidateId) => {
    if (!candidateId) return null;
    console.log(candidateId)
    if (jobSeekerProfiles[candidateId]) return jobSeekerProfiles[candidateId];

    try {
      const res = await fetch(`http://localhost:5000/api/jobseeker/${candidateId}`);
      if (!res.ok) throw new Error(`Failed to fetch JobSeeker profile for ${candidateId}`);
      const data = await res.json();
      console.log("data",data)
      // Cache it
      setJobSeekerProfiles((prev) => ({
        ...prev,
        [candidateId]: data,
      }));

      return data;
    } catch (err) {
      console.error("Error fetching JobSeeker profile:", err);
      return null;
    }
  };

  // ====== FETCH APPLICATIONS ======
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const url =
          role === "Employer"
            ? "http://localhost:5000/api/apply/employer/applications"
            : "http://localhost:5000/api/apply/my-applications";

        const res = await fetch(url, {
          headers: {
            "Content-Type": "application/json",
            "x-user-id": userId,
          },
        });

        if (!res.ok) throw new Error(`Failed: ${res.status}`);
        const data = await res.json();

        let apps = Array.isArray(data)
          ? data
          : Array.isArray(data.data)
          ? data.data
          : [];

        setApplications(apps);
        if (role === "Employer" && Array.isArray(apps)) {
          const uniqueIds = [...new Set(
            apps.map((a) => a.userId?._id || a.userId).filter(Boolean)
          )];
          console.log("unique ids",uniqueIds)
          Promise.all(uniqueIds.map((id) => fetchJobSeekerProfile(id)))
            .then(() => console.log("✅ Cached JobSeeker profiles"))
            .catch((err) => console.error("Error prefetching JobSeekers:", err));
        }
      } catch (err) {
        console.error("Error loading applications:", err);
        setApplications([]);
      }
    };

    if (userId) fetchApplications();
  }, [userId, role]);

  // ====== FILTERING ======
  const filteredApps = applications.filter((app) =>
    role === "Employer"
      ? app.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
        app.userId?.email?.toLowerCase().includes(search.toLowerCase()) ||
        app.jobId?.title?.toLowerCase().includes(search.toLowerCase())
      : app.jobId?.title?.toLowerCase().includes(search.toLowerCase()) ||
        app.jobId?.company?.toLowerCase().includes(search.toLowerCase()) ||
        app.jobId?.location?.toLowerCase().includes(search.toLowerCase())
  );

  // ================= JOB SEEKER VIEW =================
  const JobSeekerView = () => {
      const validateResumeLink = async (url) => {
      if (!url) return false;

      const allowedPatterns = [
        /\.(pdf|doc|docx|png|jpg|jpeg)$/i,  // direct files
        /drive\.google\.com\/file\/d\//i,   // Google Drive files
        /dropbox\.com\/s\//i                // Dropbox share
      ];

      if (!allowedPatterns.some((p) => p.test(url))) {
        alert("Please provide a valid file link (Drive, Dropbox, or direct file).");
        return false;
      }

      try {
        // Step 1: Fetch the page contents
        const res = await fetch(url);
        const text = await res.text();

        // Step 2: Check if it requires sign-in or access denied
        if (
          text.includes("You need access") ||
          text.includes("Request access")
        ) {
          alert("Your Google Drive link is not public. Please set sharing to 'Anyone with the link'.");
          return false;
        }

        return true;
      } catch (err) {
        alert("Cannot access the link. Ensure it’s publicly viewable.");
        return false;
      }
    };

    const handleEditResume = async (applicationId) => {
      const newResumeUrl = prompt("Enter new resume URL (e.g. Google Drive link):");
      if (!newResumeUrl) return;

      const isValid = await validateResumeLink(newResumeUrl);
      if (!isValid) return; // stop execution if invalid link

      try {
        const res = await fetch(
          `http://localhost:5000/api/apply/edit-resume/${applicationId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "x-user-id": userId,
            },
            body: JSON.stringify({ resumeUrl: newResumeUrl }),
          }
        );

        if (!res.ok) throw new Error("Failed to update resume");

        alert("✅ Resume updated successfully!");
        setApplications((prev) =>
          prev.map((app) =>
            app._id === applicationId ? { ...app, resumeUrl: newResumeUrl } : app
          )
        );
      } catch (err) {
        console.error("Error updating resume:", err);
        alert("❌ Failed to update resume");
      }
    };

    const handleDeleteApplication = async (applicationId) => {
      if (!window.confirm("Are you sure you want to delete this application?")) return;

      try {
        const res = await fetch(
          `http://localhost:5000/api/apply/${applicationId}`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              "x-user-id": userId,
            },
          }
        );

        if (!res.ok) throw new Error("Failed to delete application");

        alert("🗑 Application deleted successfully!");
        setApplications((prev) => prev.filter((a) => a._id !== applicationId));
      } catch (err) {
        console.error("Error deleting application:", err);
        alert("❌ Failed to delete application");
      }
    };

    return (
      <>
        {Array.isArray(filteredApps) && filteredApps.length > 0 ? (
          Object.entries(
            filteredApps
              .sort((a, b) => new Date(b.appliedOn) - new Date(a.appliedOn))
              .reduce((acc, app) => {
                const appliedDate = new Date(app.appliedOn);
                const today = new Date();
                const dateKey =
                  appliedDate.toDateString() === today.toDateString()
                    ? "Today"
                    : appliedDate.toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      });
                if (!acc[dateKey]) acc[dateKey] = [];
                acc[dateKey].push(app);
                return acc;
              }, {})
          ).map(([date, apps]) => (
            <div key={date}>
              <h4
                style={{
                  marginTop: "8px",
                  marginBottom: "10px",
                  color: "#777",
                  fontWeight: "600",
                }}
              >
                {date}
              </h4>
              {apps.map((app) => (
                <div
                  key={app._id}
                  className="history-item"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                    background:""
                  }}
                >
                  <div className="history-left">
                    <div className="logo-sm">
                      <img
                        src={app.jobId?.logo || "/logo.png"}
                        alt={app.jobId?.company}
                      />
                    </div>
                  </div>
                  <div className="history-mid">
                    <div className="job-title">{app.jobId?.title}</div>
                    <div className="muted">
                      {app.jobId?.company} • {app.status} •{" "}
                      {new Date(app.appliedOn).toLocaleDateString("en-IN")}
                    </div>
                  </div>
                  <div
                    className="history-right"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    {/* View Resume */}
                    {app.resumeUrl && (
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pill in-review"
                        style={{
                          textDecoration: "none",
                          backgroundColor: "#2563eb",
                          color: "#fff",
                          padding: "6px 12px",
                          borderRadius: "20px",
                          fontSize: "13px",
                          fontWeight: 500,
                        }}
                      >
                        View Resume
                      </a>
                    )}

                    {/* Edit Resume */}
                    <button
                      onClick={() => handleEditResume(app._id)}
                      style={{
                        backgroundColor: "#facc15",
                        color: "#000",
                        border: "none",
                        borderRadius: "20px",
                        padding: "6px 12px",
                        fontSize: "13px",
                        cursor: "pointer",
                        fontWeight: 500,
                      }}
                    >
                      ✏️ Edit
                    </button>

                    {/* Delete Application */}
                    <button
                      onClick={() => handleDeleteApplication(app._id)}
                      style={{
                        backgroundColor: "#ef4444",
                        color: "#fff",
                        border: "none",
                        borderRadius: "20px",
                        padding: "6px 12px",
                        fontSize: "13px",
                        cursor: "pointer",
                        fontWeight: 500,
                      }}
                    >
                      🗑 Delete
                    </button>

                    <span
                      className={`pill ${
                        app.status === "Rejected"
                          ? "declined"
                          : app.status === "Hired"
                          ? "hired"
                          : app.status === "Interviewed"
                          ? "interviewed"
                          : app.status === "Applied"
                          ? "applied"
                          : "in-review"
                      }`}
                    >
                      {app.status || "In Review"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ))
        ) : (
          <p className="muted">No applications found</p>
        )}
      </>
    );
  };

  // ================= EMPLOYER VIEW =================
  const EmployerView = () => {
    const getInitial = (name) => (name ? name.charAt(0).toUpperCase() : "?");
    const handleStatusChange = async (applicationId, newStatus) => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/apply/update-status/${applicationId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "x-user-id": userId,
            },
            body: JSON.stringify({ status: newStatus }),
          }
        );

        if (!res.ok) throw new Error("Failed to update status");

        setApplications((prev) =>
          prev.map((app) =>
            app._id === applicationId ? { ...app, status: newStatus } : app
          )
        );
      } catch (err) {
        console.error("Status update failed:", err);
        alert("Error updating status");
      }
    };

    const statusOptions = [
      "applied",
      "in review",
      "interviewed",
      "hired",
      "rejected",
    ];

    return (
      <>
                      {Array.isArray(filteredApps) && filteredApps.length > 0 ? (
                        Object.entries(
                          applications
                            .sort((a, b) => new Date(b.appliedOn) - new Date(a.appliedOn))
                            .reduce((acc, app) => {
                              const appliedDate = new Date(app.appliedOn);
                              const today = new Date();
                              const dateKey =
                                appliedDate.toDateString() === today.toDateString()
                                  ? "Today"
                                  : appliedDate.toLocaleDateString("en-US", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    });
                              if (!acc[dateKey]) acc[dateKey] = [];
                              acc[dateKey].push(app);
                              return acc;
                            }, {})
                        ).map(([date, apps]) => (
                          <div key={date}>
                            <h4
                              style={{
                                marginTop: "8px",
                                marginBottom: "10px",
                                color: "#777",
                                fontWeight: "600",
                              }}
                            >
                              {date}
                            </h4>
                            {apps.map((app) => (
                              <div key={app._id} className="history-item">
                                <div className="history-left">
                                  <div>
                                    {jobSeekerProfiles[app.userId?._id || app.userId]?.profilePicture ? (
                                      <img
                                        src={jobSeekerProfiles[app.userId?._id || app.userId]?.profilePicture}
                                        alt="Profile"
                                        style={{
                                          width: "50px",
                                          height: "50px",
                                          objectFit: "cover",
                                          borderRadius: "50%",
                                          border:"2px solid #ddd"
                                        }}
                                      />
                                    ) : (
                                       <div
                                        style={{
                                          width: "50px",
                                          height: "50px",
                                          borderRadius: "50%",
                                          backgroundColor: "#2563eb", // blue background
                                          color: "white",
                                          fontWeight: "bold",
                                          fontSize: "20px",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                        }}
                                      >
                                        {getInitial(app.userId?.name)}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <div className="history-mid">
                                  <div className="job-title">{app.userId?.name}</div>
                                    <div className="muted flex items-center gap-2 whitespace-nowrap">
                                        <FaEnvelope className="text-gray-500" />
                                        <span>{app.userId?.email}</span>
                                        <div style={{ width: "40px" }} /> {/* tab-like space */}
                                        <FaPhone className="text-gray-500" />
                                        <span>{jobSeekerProfiles[app.userId?._id || app.userId]?.contactNo || "N/A"}</span>
                                    </div>
                                  <div className="muted">Applied for: {app.jobId?.title}</div>
                                </div>
                                <div
                                  className="history-right"
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "10px",
                                  }}
                                >
                                  {/* ✅ View Profile Button (New) */}
                                  <Link
                                    to={`/jobseeker-profile/${app.userId?._id || app.userId}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="pill in-review"
                                    style={{
                                        color: "white",
                                        fontWeight: "600",
                                        textDecoration: "none",
                                        backgroundColor: "#49e347ff" // 🔹 removed underline
                                    }}
                                  >
                                    View Profile
                                  </Link>
                                  <Link
                                    to={app.resumeUrl || "#"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="pill in-review"
                                    style={{
                                      textDecoration: "none",
                                      backgroundColor: "#3498db",
                                      color: "#fff",
                                      padding: "5px 12px",
                                      borderRadius: "20px",
                                      fontSize: "13px",
                                      fontWeight: 500,
                                    }}
                                  >
                                    View Resume
                                  </Link>

                                  <select
                                    value={app.status || "Applied"}
                                    onChange={(e) =>
                                      handleStatusChange(app._id, e.target.value)
                                    }
                                    style={{
                                      padding: "6px 10px",
                                      borderRadius: "20px",
                                      border: "1px solid #ccc",
                                      backgroundColor: "#f5f5f5",
                                      fontWeight: 500,
                                      cursor: "pointer",
                                    }}
                                  >
                                    {statusOptions.map((s) => (
                                      <option key={s} value={s}>
                                        {s}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            ))}
                          </div>
                        ))
                      ) : (
                        <p className="muted">No candidates have applied yet.</p>
                      )}
                    </>
    );
  };

  // ================= MAIN RETURN =================
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div
        className={`overlay ${sidebarOpen ? "visible" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Topbar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingRight: "20px",
        }}
      >
        <Topbar
          onMenuClick={() => setSidebarOpen(true)}
          search={search}
          setSearch={setSearch}
        />
      </div>

      <h2
        className="section-title"
        style={{ textAlign: "left", marginLeft: "100px" }}
      >
        {role === "Employer" ? "Received Applications" : "My Applications"}
      </h2>

      <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: "60%",
            maxWidth: "900px",
            minWidth: "400px",
          }}
        >
          {role === "Employer" ? <EmployerView /> : <JobSeekerView />}
        </div>
      </div>

      {!isLoggedIn && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999,
            backdropFilter: "blur(4px)",
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "25px 35px",
              borderRadius: "12px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
              textAlign: "center",
              width: "400px",
            }}
          >
            <h2 style={{ marginBottom: "10px" }}>Login Required</h2>
            <p>You must log in to view this page.</p>
            <Link
              to="/login"
              style={{
                backgroundColor: "#2563eb",
                color: "#fff",
                padding: "10px 20px",
                borderRadius: "6px",
                textDecoration: "none",
                fontWeight: "bold",
                display: "inline-block",
                marginTop: "15px",
              }}
            >
              Go to Login
            </Link>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default Applications;
