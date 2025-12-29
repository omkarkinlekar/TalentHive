// src/pages/ScheduleInterview.js
import React, { useState, useEffect } from "react";
import Sidebar from "../layout/Sidebar";
import Topbar from "../layout/Topbar";
import Footer from "../components/Footer";
import "../layout/dashboard.css";

function ScheduleInterview() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [interviews, setInterviews] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [formData, setFormData] = useState({
    jobId: "",
    candidateId: "",
    date: "",
    time: "",
  });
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

  const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
  const userId = savedData?.id;
  const role = savedData?.role || "Job Seeker";

  useEffect(() => {
    fetchInterviews();
    fetchApplications();
    fetchJobs();
  }, []);

  const fetchInterviews = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/interview/${userId}`);
      const data = await res.json();
      console.log("interview data",data)
      setInterviews(data || []);
    } catch (err) {
      console.error("Error fetching interviews:", err);
    }
  };

  const fetchJobs = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/jobs");
      const allJobs = await res.json();
      setJobs(allJobs);
    } catch (err) {
      console.error("Error fetching jobs:", err);
    }
  };

  const fetchApplications = async () => {
    try {
      const endpoint =
        role === "Employer"
          ? "http://localhost:5000/api/apply/employer/applications"
          : "http://localhost:5000/api/apply/my-applications";

      const res = await fetch(endpoint, {
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId,
        },
      });

      const data = await res.json();
      setApplications(Array.isArray(data) ? data : []);
      if (role === "Employer" && Array.isArray(data)) {
          const uniqueIds = [...new Set(
            data.map((a) => a.userId?._id || a.userId).filter(Boolean)
          )];
          console.log("unique ids",uniqueIds)
          Promise.all(uniqueIds.map((id) => fetchJobSeekerProfile(id)))
            .then(() => console.log("✅ Cached JobSeeker profiles"))
            .catch((err) => console.error("Error prefetching JobSeekers:", err));
        }
    } catch (err) {
      console.error("Error fetching applications:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.jobId || !formData.candidateId || !formData.date || !formData.time) {
      alert("Please fill all fields.");
      return;
    }

    try {
      const selectedJob = jobs.find((j) => j._id === formData.jobId);
      const selectedCandidate = applications.find(
        (a) => a.userId?._id === formData.candidateId
      );

      const payload = {
        employerId: userId,
        candidateId: selectedCandidate.userId?._id,
        candidateName: selectedCandidate.userId?.name,
        position: selectedJob?.title || "N/A",
        company: selectedJob?.company || "N/A",
        date: formData.date,
        time: formData.time,
        jobId: selectedJob?._id, 
      };

      const res = await fetch("http://localhost:5000/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to schedule interview");

      await fetchInterviews();
      alert("Interview scheduled successfully!");
      setFormData({ jobId: "", candidateId: "", date: "", time: "" });
    } catch (err) {
      console.error("Error scheduling interview:", err);
      alert("Error scheduling interview");
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this interview?");
    if (!confirmDelete) return;
    try {
      const res = await fetch(`http://localhost:5000/api/interview/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      setInterviews((prev) => prev.filter((i) => i._id !== id));
      alert("Interview deleted");
    } catch (err) {
      console.error(err);
    }
  };

  const filteredInterviews =
  role === "Employer"
    ? interviews.filter((i) => String(i.employerId) === String(userId))
    : interviews.filter(
        (i) =>
          String(i.candidateId?._id || i.candidateId) === String(userId)
      );


  const myJobs = jobs.filter(
    (job) => String(job.postedBy) === String(userId)
  );

  const reviewCandidates = Array.isArray(applications)
    ? applications.filter((app) => {
        const status = app.status?.toLowerCase().trim();
        const jobMatch = myJobs.some(
          (job) => String(job._id) === String(app.jobId?._id)
        );
        return status === "in review" && jobMatch;
      })
    : [];

  const myReviewApplications = applications.filter(
    (a) => a.candidateId === userId && a.status === "in review"
  );

  return (
    <div className="dashboard-root" style={{ backgroundColor: "#0f172a" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div
        className={`overlay ${sidebarOpen ? "visible" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />
      <div className="main-column">
        <Topbar onMenuClick={() => setSidebarOpen(true)} search={search} setSearch={setSearch} />

        <main className="dashboard-container">
          <h1 style={{ color: "#f8fafc" }}>Schedule Interview</h1>

          {/* 🟢 EMPLOYER VIEW */}
          {role === "Employer" ? (
            <>
              <form
                onSubmit={handleSubmit}
                className="card"
                style={{
                  backgroundColor: "#1e293b",
                  color: "#f8fafc",
                  padding: "20px",
                  borderRadius: "12px",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.4)",
                  marginBottom: "20px",
                }}
              >
                <h3 style={{ borderBottom: "1px solid #334155", paddingBottom: "8px" }}>
                  Schedule New Interview
                </h3>

                <select
                  value={formData.jobId}
                  required
                  onChange={(e) => setFormData({ ...formData, jobId: e.target.value })}
                  style={{
                    marginBottom: "10px",
                    padding: "10px",
                    borderRadius: "8px",
                    backgroundColor: "#0f172a",
                    color: "white",
                    border: "1px solid #334155",
                  }}
                >
                  <option value="">Select Job</option>
                  {myJobs.map((job) => (
                    <option key={job._id} value={job._id}>
                      {job.title} ({job.company})
                    </option>
                  ))}
                </select>

                <select
                  value={formData.candidateId}
                  required
                  onChange={(e) => setFormData({ ...formData, candidateId: e.target.value })}
                  style={{
                    marginBottom: "10px",
                    padding: "10px",
                    borderRadius: "8px",
                    backgroundColor: "#0f172a",
                    color: "white",
                    border: "1px solid #334155",
                  }}
                >
                  <option value="">Select Candidate</option>
                  {reviewCandidates.map((app) => (
                    <option key={app._id} value={app.userId?._id}>
                      {app.userId?.name}
                    </option>
                  ))}
                </select>

                <div style={{ display: "flex", gap: "10px" }}>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    style={{
                      flex: 1,
                      padding: "10px",
                      borderRadius: "8px",
                      border: "1px solid #334155",
                      backgroundColor: "#0f172a",
                      color: "white",
                    }}
                  />
                  <input
                    type="time"
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    style={{
                      flex: 1,
                      padding: "10px",
                      borderRadius: "8px",
                      border: "1px solid #334155",
                      backgroundColor: "#0f172a",
                      color: "white",
                    }}
                  />
                </div>

                <button
                  type="submit"
                  style={{
                    marginTop: "12px",
                    backgroundColor: "#2563eb",
                    color: "white",
                    padding: "10px 20px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                    transition: "background 0.2s ease",
                  }}
                  onMouseOver={(e) => (e.target.style.backgroundColor = "#1d4ed8")}
                  onMouseOut={(e) => (e.target.style.backgroundColor = "#2563eb")}
                >
                  Schedule Interview
                </button>
              </form>

              {/* INTERVIEW LIST */}
              <div
                className="card"
                style={{
                  backgroundColor: "#1e293b",
                  color: "white",
                  padding: "20px",
                  borderRadius: "12px",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.4)",
                }}
              >
                <h3 style={{ borderBottom: "1px solid #334155", paddingBottom: "8px" }}>
                  Your Scheduled Interviews
                </h3>

                {filteredInterviews.length === 0 ? (
                  <p style={{ color: "#94a3b8" }}>No interviews scheduled yet.</p>
                ) : (
                  filteredInterviews.map((int) => {
                    let displayImage = "";
                    let displayName = "";
                    const candidateId = int.candidateId?._id || int.candidateId;
                    console.log("job seeker", candidateId);

                    const candidateProfile = jobSeekerProfiles[candidateId];
                    if (!candidateProfile) {
                      fetchJobSeekerProfile(candidateId); // lazy load if missing
                    }

                    displayImage = candidateProfile?.profilePicture || "https://i.pravatar.cc/60";
                    displayName = candidateProfile?.fullName || int.candidateName || "Candidate";

                    // ✅ ADD RETURN HERE
                    return (
                      <div
                        key={int._id}
                        style={{
                          backgroundColor: "#0f172a",
                          color: "white",
                          padding: "12px",
                          borderRadius: "8px",
                          marginTop: "8px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          border: "1px solid #334155",
                        }}
                      >
                        {/* LEFT SECTION — Image + Details */}
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <img
                            src={displayImage}
                            alt={displayName}
                            style={{
                              width: "50px",
                              height: "50px",
                              borderRadius: "50%",
                              border: "2px solid #2563eb",
                            }}
                          />
                          <div>
                            <strong>{displayName}</strong> – {int.position} ({int.company})
                            <div style={{ color: "#60a5fa", fontSize: "14px", marginTop: "4px" }}>
                              {int.date} • {int.time}
                            </div>
                          </div>
                        </div>

                        {/* RIGHT SECTION — Delete Button */}
                        <button
                          onClick={() => handleDelete(int._id)}
                          style={{
                            backgroundColor: "#dc2626",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            padding: "6px 12px",
                            cursor: "pointer",
                            transition: "background 0.2s ease",
                          }}
                          onMouseOver={(e) => (e.target.style.backgroundColor = "#b91c1c")}
                          onMouseOut={(e) => (e.target.style.backgroundColor = "#dc2626")}
                        >
                          Delete
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            // 🟦 JOB SEEKER VIEW
            <div
              className="card"
              style={{
                backgroundColor: "#1e293b",
                color: "white",
                padding: "20px",
                borderRadius: "12px",
                boxShadow: "0 4px 8px rgba(0,0,0,0.4)",
              }}
            >
              <h3 style={{ borderBottom: "1px solid #334155", paddingBottom: "8px" }}>
                My Interviews
              </h3>

              {filteredInterviews.length === 0 ? (
                <p style={{ color: "#94a3b8" }}>No interviews scheduled yet.</p>
              ) : (
                filteredInterviews.map((int) => (
                  <div
                    key={int._id}
                    style={{
                      backgroundColor: "#0f172a",
                      padding: "12px",
                      borderRadius: "10px",
                      marginTop: "10px",
                      display: "flex",
                      alignItems: "center",
                      border: "1px solid #334155",
                    }}
                  >
                    {(() => {
                      const matchedJob = jobs.find((job) => String(job._id) === String(int.jobId));
                      const logo = matchedJob?.logo || "https://via.placeholder.com/60?text=Logo";
                      return (
                        <img
                          src={logo}
                          alt={int.company}
                          style={{
                            width: "50px",
                            height: "50px",
                            borderRadius: "50%",
                            marginRight: "15px",
                            border: "2px solid #2563eb",
                            objectFit: "cover",
                          }}
                        />
                      );
                    })()}                   
                    <div>
                      <div style={{ fontWeight: "600" }}>{int.company}</div>
                      <div style={{ color: "#94a3b8" }}>{int.position}</div>
                      <div style={{ color: "#60a5fa" }}>
                        {int.date} • {int.time}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
}

export default ScheduleInterview;
