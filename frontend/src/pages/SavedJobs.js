// src/pages/SavedJobs.js
import React, { useEffect, useState } from "react";
import Sidebar from "../layout/Sidebar";
import Topbar from "../layout/Topbar";
import Footer from "../components/Footer";
import "../layout/dashboard.css";
import { Link } from "react-router-dom";
import { Clock } from "lucide-react"; // 🕒 Icon import
import { useNavigate } from "react-router-dom";

function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState([]); // Track applied jobs
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
  const isLoggedIn = savedData && savedData.email && savedData.email.trim() !== "";
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSavedJobs = async () => {
      try {
        const user = JSON.parse(sessionStorage.getItem("loginData"));
        if (!user) return;

        // Fetch saved jobs
        const res = await fetch(`http://localhost:5000/api/saved/${user.id}`);
        const data = await res.json();
        setSavedJobs(data || []);

        // Fetch applied jobs to check status
        const resApps = await fetch("http://localhost:5000/api/apply/my-applications", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": user.id,
          },
        });
        const appsData = await resApps.json();
        const appliedIds = appsData.map((a) => a.jobId?._id);
        setAppliedJobs(appliedIds);
        console.log(setAppliedJobs)
      } catch (err) {
        console.error("Error fetching saved jobs:", err);
      }
    };
    fetchSavedJobs();
  }, []);

  const filteredJobs = savedJobs.filter(
    (job) =>
      job.title?.toLowerCase().includes(search.toLowerCase()) ||
      job.company?.toLowerCase().includes(search.toLowerCase()) ||
      job.location?.toLowerCase().includes(search.toLowerCase())
  );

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
        <Topbar onMenuClick={() => setSidebarOpen(true)} search={search} setSearch={setSearch} />
      </div>

      <h2 className="section-title" style={{ textAlign: "left", marginLeft: "100px" }}>
        Saved Jobs
      </h2>

      {/* Centered content wrapper */}
      <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: "60%", // 👈 Adjust page width here
            maxWidth: "900px",
            minWidth: "400px",
          }}
        >
          <div className="saved-list">
            {filteredJobs.length === 0 ? (
              <div className="muted">No jobs match your search.</div>
            ) : (
                filteredJobs.map((job) => {
                    const daysLeft = Math.ceil(
                        (new Date(job.DueOn) - new Date()) / (1000 * 60 * 60 * 24)
                    );
                    const isExpired = daysLeft < 0;
                    const hasApplied = appliedJobs.includes(job._id); // ✅ Check if user already applied

                    // Determine text
                    const daysLeftText = isExpired
                        ? "Expired"
                        : hasApplied
                        ? `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`
                        : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left to apply`;

                    return (
                        <div key={job._id} className="saved-item"
                          onClick={() => {
                            if (!hasApplied && !isExpired) {
                              // 👇 Redirect to Jobs page with job ID
                              navigate(`/jobs`);
                            }
                          }}
                        >
                        <div className="saved-left">
                            <div className="logo-sm">
                            <img
                                src={job.logo || "https://via.placeholder.com/40"}
                                alt={job.company}
                            />
                            </div>
                            <div>
                            <div className="job-title">{job.title}</div>
                            <div className="muted">
                                {job.company} • {job.location}
                            </div>
                            </div>
                        </div>

                        {/* ✅ Always show pill, but with different text for applied/not applied */}
                        <div
                            className="pill"
                            style={{
                            fontSize: "13px",
                            fontWeight: 500,
                            color: isExpired
                                ? "#999"
                                : daysLeft <= 3
                                ? "#e74c3c"
                                : "#16a085",
                            backgroundColor: isExpired
                                ? "rgba(153,153,153,0.15)"
                                : daysLeft <= 3
                                ? "rgba(231,76,60,0.15)"
                                : "rgba(22,160,133,0.15)",
                            borderRadius: "999px",
                            padding: "6px 14px",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            whiteSpace: "nowrap",
                            }}
                        >
                            <Clock size={14} />
                            {daysLeftText}
                        </div>
                        </div>
                    );
                })
            )}
          </div>
        </div>
      </div>

      <Footer />

      {/* Login modal overlay */}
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
            <p>You must log in to view Notifications.</p>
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
    </div>
  );
}

export default SavedJobs;
