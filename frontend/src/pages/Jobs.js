// src/pages/Jobs.js
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../layout/Sidebar";
import Topbar from "../layout/Topbar";
import Footer from "../components/Footer";
import "../layout/dashboard.css";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [savedJobs, setSavedJobs] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Modal / form state
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    description: "",
    type: "",
    experience: "",
    logo: "",
    qualification: "",
    responsibilities: "",
    DueOn: "",
    isDeleted: false,
  });
  const [editingJobId, setEditingJobId] = useState(null);

  // track applied jobs so we can disable apply button after applying
  const [appliedJobs, setAppliedJobs] = useState(new Set());

  // job detail panel
  const [selectedJob, setSelectedJob] = useState(null); // job object or null
  const [panelOpen, setPanelOpen] = useState(false);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [applyData, setApplyData] = useState({ resume: "", coverLetter: "" });

  // Fetch session data
  const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
  const userId = savedData?.id || null;
  const userRole = savedData?.role || null; // "Employer" or "jobseeker" (based on your stored value)
  const isLoggedIn = savedData && savedData.email && savedData.email.trim() !== "";
  const isEmployer = userRole && userRole.toLowerCase() === "employer";

  // headers helper
  const authHeaders = {
    "Content-Type": "application/json",
    "x-user-id": userId,
  };

  // Fetch all jobs
  const fetchJobs = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/jobs");
      if (!res.ok) throw new Error("Failed to fetch jobs");
      const data = await res.json();
      console.log("Fetched applied jobs:", data);
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setJobs([]);
    }
  };

  useEffect(() => {
    const fetchSavedJobs = async () => {
      if (!userId) return;
      try {
        const res = await fetch(`http://localhost:5000/api/saved/${userId}`);
        if (!res.ok) throw new Error("Failed to fetch saved jobs");
        const data = await res.json();
        setSavedJobs(data.map((job) => job._id)); // extract job IDs
      } catch (err) {
        console.error("Error fetching saved jobs:", err);
      }
    };

    fetchSavedJobs();
  }, [userId]);

  useEffect(() => {
    fetchJobs();
  }, []);

  // Save / unsave jobs locally (placeholder - wire to backend if you add saved endpoint)
  const toggleSaveJob = async (jobId) => {
    if (!userId) {
      alert("Please log in to save jobs.");
      return;
    }

    const isSaved = savedJobs.includes(jobId);
    try {
      if (isSaved) {
        // Unsave job
        const res = await fetch(`http://localhost:5000/api/saved/unsave/${jobId}/${userId}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Failed to unsave job");
        setSavedJobs((prev) => prev.filter((id) => id !== jobId));
        alert("Job removed from saved list.");
      } else {
        // Save job
        const res = await fetch(`http://localhost:5000/api/saved/save`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, jobId }),
        });
        if (!res.ok) throw new Error("Failed to save job");
        setSavedJobs((prev) => [...prev, jobId]);
        alert("Job saved successfully!");
      }
    } catch (err) {
      console.error("Error toggling saved job:", err);
      alert(err.message);
    }
  };


  // Delete job (only employer who posted)
  const deleteJob = async (jobId) => {
    if (!isEmployer) return alert("Only employers can delete jobs");
    if (!window.confirm("Are you sure you want to delete this job?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/jobs/${jobId}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data?.message || "Failed to delete");
        return;
      }
      alert(data.message || "Deleted");
      // close panel if it was showing this job
      if (selectedJob?._id === jobId) {
        closeJobPanel();
      }
      fetchJobs();
    } catch (err) {
      console.error(err);
      alert("Failed to delete job");
    }
  };

  useEffect(() => {
    const fetchAppliedJobs = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/apply/my-applications", {
          headers: authHeaders,
        });

        if (!res.ok) {
          console.error("Failed to fetch applied jobs:", res.statusText);
          return;
        }

        const data = await res.json();
        console.log("Fetched applied jobs:", data);

        // Extract jobIds
        const appliedSet = new Set(
          data.map(app =>
            typeof app.jobId === "object" ? app.jobId._id : app.jobId
          )
        );

        setAppliedJobs(appliedSet);
      } catch (error) {
        console.error("Error fetching applied jobs:", error);
      }
    };

    fetchAppliedJobs();
  }, []);


  // Open modal for create
  const openCreateModal = () => {
    setEditingJobId(null);
    setFormData({
      title: "",
      company: "",
      location: "",
      salary: "",
      description: "",
      type: "",
      experience: "",
      logo: "",
      qualification: "",
      responsibilities: "",
      DueOn: "",
      isDeleted: false,
    });
    setShowModal(true);
  };

  // Edit job: populate form and open modal
  const editJob = (job) => {
    setFormData({
      title: job.title || "",
      company: job.company || "",
      location: job.location || "",
      salary: job.salary || "",
      description: job.description || "",
      type: job.type || "",
      experience: job.experience || "",
      logo: job.logo || "",
      qualification: job.qualification || "",
      responsibilities: job.responsibilities || "",
      DueOn: job.DueOn ? new Date(job.DueOn).toISOString().slice(0, 10) : "",
      isDeleted: job.isDeleted || false,
    });
    setEditingJobId(job._id);
    setShowModal(true);
  };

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

  // Submit create/edit job
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isEmployer) return alert("Only employers can create or edit jobs");

    // basic local validation
    const required = ["title", "company", "location", "salary", "description", "type", "experience", "logo", "qualification", "responsibilities", "DueOn"];
    for (let key of required) {
      if (!formData[key]) return alert("All fields are required");
    }

    try {
      const url = editingJobId
        ? `http://localhost:5000/api/jobs/${editingJobId}`
        : "http://localhost:5000/api/jobs";
      const method = editingJobId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data?.message || "Failed to save job");
        return;
      }
      alert(data.message || (editingJobId ? "Job updated" : "Job created"));
      setShowModal(false);
      setEditingJobId(null);
      // refresh jobs
      fetchJobs();
    } catch (err) {
      console.error(err);
      alert("Failed to submit job");
    }
  };

  // Job detail panel open/close
  const openJobPanel = (job) => {
    setSelectedJob(job);
    setShowApplyForm(false);
    setPanelOpen(true);
  };
  const closeJobPanel = () => {
    setPanelOpen(false);
    // delay clearing selected to let animation finish (optional)
    setTimeout(() => setSelectedJob(null), 260);
  };

  const filteredJobs = jobs.filter((job) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (job.title || "").toLowerCase().includes(q) ||
      (job.company || "").toLowerCase().includes(q) ||
      (job.location || "").toLowerCase().includes(q)
    );
  });

  // small shared style used by modal inputs (kept similar to your modal)
  const modalInputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.08)",
    background: "rgba(255,255,255,0.04)",
    color: "#f3f4f6",
    outline: "none",
    fontSize: 14,
  };

  const isExpired = (job) => {
    if (!job?.DueOn) return false;
    return new Date(job.DueOn) < new Date();
  };

  return (
    <>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className={`overlay ${sidebarOpen ? "visible" : ""}`} onClick={() => setSidebarOpen(false)} />

      {/* Topbar + Create button inline */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingRight: "20px" }}>
        <Topbar onMenuClick={() => setSidebarOpen(true)} search={search} setSearch={setSearch} />
        {isEmployer && (
          <button
            onClick={openCreateModal}
            style={{
              background: "linear-gradient(90deg,#0b72ff,#5a7dff)",
              color: "#fff",
              border: "none",
              padding: "10px 14px",
              borderRadius: 10,
              cursor: "pointer",
              boxShadow: "0 6px 20px rgba(11,114,255,0.18)",
            }}
          >
            Create Job
          </button>
        )}
      </div>

      <div style={{ fontFamily: "Inter, sans-serif", backgroundColor: "#f9fbfd", minHeight: "100vh", padding: "24px 40px", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "30px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px", flex: 1 }}>
            {filteredJobs.map((job) => (
              <div
                key={job._id}
                style={{
                  backgroundColor: "#fff",
                  borderRadius: "16px",
                  padding: "20px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                  transition: "0.3s",
                  background: "linear-gradient(180deg, #f9fafc 0%, #eef2ff 100%)",
                  cursor: "pointer",
                }}
                // clicking anywhere on the card opens the details panel
                onClick={() => openJobPanel(job)}
              >
                <div style={{ display: "flex", alignItems: "center", marginBottom: "12px", gap: "12px", background: "#dadee7", borderRadius: "8px", padding: "12px" }}>
                  <img src={job.logo || "https://via.placeholder.com/40"} alt={job.company} style={{ width: "48px", height: "48px", borderRadius: "8px", objectFit: "cover" }} />
                  <div style={{ flex: "1 1 auto" }}>
                    <h3 style={{ margin: 0, fontSize: "16px" }}>{job.title}</h3>
                    <p style={{ margin: 0, color: "#666", fontSize: "13px" }}>{job.company} — {job.location}</p>
                  </div>

                  {/* Save toggle - stops propagation so card click doesn't open panel */}
                  {!isEmployer && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSaveJob(job._id);
                    }}
                    style={{
                      marginLeft: "12px",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "18px",
                      color: savedJobs.includes(job._id) ? "#2563eb" : "#aaa",
                      transition: "color 0.3s, transform 0.2s",
                    }}
                    title={savedJobs.includes(job._id) ? "Remove from Saved" : "Save Job"}
                  >
                    {savedJobs.includes(job._id) ? <FaBookmark /> : <FaRegBookmark />}
                  </button>
                  )}
                </div>

                <p style={{ fontSize: "14px", color: "#555", marginBottom: "12px" }}>{job.description?.slice(0, 120) || "No description available..."}</p>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: "600", color: "#2563eb", fontSize: "14px" }}>{job.salary}</span>

                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {!isEmployer && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // 🚀 THIS IS THE FIX
                          if (() =>!isExpired(job)) openJobPanel(job);
                        }}
                        disabled={appliedJobs.has(job._id) || isExpired(job)}
                        style={{
                          background: isExpired(job)
                            ? "#9ca3af" // grey for expired
                            : appliedJobs.has(job._id)
                            ? "#10b981" // green for applied
                            : "linear-gradient(90deg, #0b72ff, #5a7dff)", // blue gradient
                          color: "#fff",
                          border: "1px solid #e5e7eb",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          cursor:
                            appliedJobs.has(job._id) || isExpired(job) ? "not-allowed" : "pointer",
                          opacity: appliedJobs.has(job._id) || isExpired(job) ? 0.85 : 1,
                          transition: "all 0.2s ease-in-out",
                        }}
                      >
                        {isExpired(job)

                          ? "Expired ❌"
                          : appliedJobs.has(job._id)
                          ? "Applied ✅"
                          : "Apply Now"}
                      </button>
                    )}

                    {/* If employer and postedBy matches, show inline Edit/Delete in card footer (stop propagation) */}
                    {isEmployer && job.postedBy?.toString() === userId && (
                      <>
                        <button
                          onClick={(e) => { e.stopPropagation(); editJob(job); }}
                          style={{ backgroundColor: "#0b72ff", color: "#fff", padding: "6px 12px", borderRadius: "6px", border: "none", cursor: "pointer" }}
                        >
                        ✏️ Edit
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteJob(job._id); }}
                          style={{ backgroundColor: "#ef4444", color: "#fff", padding: "6px 12px", borderRadius: "6px", border: "none", cursor: "pointer" }}
                        >
                        🗑 Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {filteredJobs.length === 0 && (
              <div style={{ padding: 20, borderRadius: 12, background: "#fff", boxShadow: "0 6px 20px rgba(0,0,0,0.04)" }}>
                <p style={{ margin: 0, color: "#6b7280" }}>No jobs found.</p>
              </div>
            )}
          </div>
        </div>

        {!isLoggedIn && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0, 0, 0, 0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 999, backdropFilter: "blur(4px)" }}>
            <div style={{ backgroundColor: "#fff", padding: "25px 35px", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.3)", textAlign: "center", width: "400px" }}>
              <h2 style={{ marginBottom: "10px" }}>Login Required</h2>
              <p>You must log in to view Jobs.</p>
              <Link to="/login" style={{ backgroundColor: "#2563eb", color: "#fff", padding: "10px 20px", borderRadius: "6px", textDecoration: "none", fontWeight: "bold", display: "inline-block", marginTop: "15px" }}>
                Go to Login
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Slide-in Job Details Panel (A)  */}
       <div
        aria-hidden={!panelOpen}
        onClick={closeJobPanel}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: panelOpen ? 1500 : -1,
          pointerEvents: panelOpen ? "auto" : "none",
        }}
      >
        {/* backdrop (semi-transparent) */}
        <div
          onClick={closeJobPanel}
          style={{
            position: "absolute",
            inset: 0,
            background: panelOpen ? "rgba(0,0,0,0.25)" : "transparent",
            transition: "background 200ms ease",
          }}
        />

        {/* panel container on the right */}
        <aside
          onClick={(e) => e.stopPropagation()}
          style={{
            position: "fixed",
            right: panelOpen ? 0 : -520,
            top: 72, // place below your topbar / create button area
            bottom: 24, // leave space for footer; adjust if your footer is taller
            width: 520,
            maxWidth: "92vw",
            background: "linear-gradient(rgba(12, 16, 32, 0.95), rgba(10, 12, 28, 0.92))",
            borderRadius: "12px",
            boxShadow: "0 30px 80px rgba(2,6,24,0.2)",
            padding: 20,
            overflowY: "auto",
            transition: "right 260ms cubic-bezier(.2,.9,.2,1)",
            zIndex: 1600,
            display: selectedJob ? "block" : "none",
            margin: "40px 40px 40px 40px"
          }}
        >
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12,}}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <img src={selectedJob?.logo || "https://via.placeholder.com/64"} alt={selectedJob?.company} style={{ width: 64, height: 64, borderRadius: 10, objectFit: "cover" }} />
              <div>
                <h3 style={{ margin: 0 ,color: "white"}}>{selectedJob?.title}</h3>
                <p style={{ margin: 0, color: "white", fontSize: 13 }}>{selectedJob?.company} • {selectedJob?.location}</p>
              </div>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              {!isEmployer && (
                <button
                  onClick={() => {
                    if (selectedJob && !isExpired) setShowApplyForm(true);
                  }}
                  disabled={appliedJobs.has(selectedJob?._id) || isExpired}
                  style={{
                    background: isExpired
                      ? "#9ca3af" // grey for expired
                      : appliedJobs.has(selectedJob?._id)
                      ? "#10b981" // green for applied
                      : "linear-gradient(90deg,#0b72ff,#5a7dff)", // blue gradient
                    color: "#fff",
                    border: "1px solid #e5e7eb",
                    padding: "8px 14px",
                    borderRadius: 8,
                    cursor:
                      appliedJobs.has(selectedJob?._id) || isExpired
                        ? "not-allowed"
                        : "pointer",
                    opacity: appliedJobs.has(selectedJob?._id) || isExpired ? 0.8 : 1,
                  }}
                >
                  {isExpired
                    ? "Expired ❌"
                    : appliedJobs.has(selectedJob?._id)
                    ? "Applied ✅"
                    : "Apply Now"}
                </button>
              )}
              {!isEmployer && (
              <button
                onClick={() => {
                  // Save (toggle)
                  if (!selectedJob) return;
                  toggleSaveJob(selectedJob._id);
                }}
                style={{ background: "#0b72ff", color: "#fff",border: "1px solid #e5e7eb", padding: "8px 12px", borderRadius: 8, cursor: "pointer" }}
              >
                {selectedJob && savedJobs.includes(selectedJob._id) ? "Saved" : "Save"}
              </button>)}

              <button onClick={closeJobPanel} aria-label="Close" style={{ background:"transparent", color: "#0b72ff", border: "none", fontSize: 20, cursor: "pointer" }}>✕</button>
            </div>
          </div>

          {/* Body */}
          <div style={{ marginTop: 12, color: "#111" }}>
            <section style={{ marginBottom: 12 }}>
              <h4 style={{ margin: "8px 0",color: "white" }}>Job Description</h4>
              <p style={{ color: "white", lineHeight: 1.5 }}>{selectedJob?.description || "No description provided."}</p>
            </section>

            <section style={{ marginBottom: 12 }}>
              <h4 style={{ margin: "8px 0",color: "white" }}>Roles & Responsibilities</h4>
              <p style={{ color: "white", lineHeight: 1.5 }}>{selectedJob?.responsibilities || "Not specified."}</p>
            </section>

            <section style={{ marginBottom: 12 }}>
              <h4 style={{ margin: "8px 0",color: "white" }}>Qualification</h4>
              <p style={{ color: "white", lineHeight: 1.5 }}>{selectedJob?.qualification || "Not specified."}</p>
            </section>

            <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap",color: "white" }}>
              <small style={{ border: "1px solid #e5e7eb",background: "#0b72ff", padding: "6px 10px", borderRadius: 8 }}>{selectedJob?.type}</small>
              <small style={{ border: "1px solid #e5e7eb",background: "#0b72ff", padding: "6px 10px", borderRadius: 8 }}>{selectedJob?.experience}</small>
              <small style={{ border: "1px solid #e5e7eb",background: "#0b72ff", padding: "6px 10px", borderRadius: 8 }}>Due: {selectedJob?.DueOn ? new Date(selectedJob.DueOn).toLocaleDateString() : "N/A"}</small>
            </div>
            {showApplyForm && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const isValidLink = await validateResumeLink(applyData.resume);
                  if (!isValidLink) return;
                  
                  const res = await fetch(`http://localhost:5000/api/apply/${selectedJob._id}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "x-user-id": userId },
                    body: JSON.stringify(applyData),
                  });

                  const data = await res.json();
                  if (!res.ok) return alert(data?.message || "Failed to submit application");

                  alert("Application submitted successfully");
                  setAppliedJobs((prev) => new Set(prev).add(selectedJob._id));
                  setShowApplyForm(false);
                }}
                style={{ display: "grid", gap: 10, marginTop: 15 }}
              >
                <input
                  type="text"
                  placeholder="public resume link (Google Drive, Dropbox, etc.)(required)"
                  value={applyData.resume}
                  onChange={(e) => setApplyData({ ...applyData, resume: e.target.value })}
                  style={modalInputStyle}
                  required
                />

                <textarea
                  placeholder="Cover Letter (optional)"
                  value={applyData.coverLetter}
                  onChange={(e) => setApplyData({ ...applyData, coverLetter: e.target.value })}
                  style={{ ...modalInputStyle, minHeight: 100 }}
                />

                <button
                  type="submit"
                  style={{ background: "#2563eb", color: "#fff", padding: "10px", borderRadius: 8 }}
                >
                  Submit Application
                </button>

                <button
                  type="button"
                  onClick={() => setShowApplyForm(false)}
                  style={{ padding: "8px", borderRadius: 8 }}
                >
                  Cancel
                </button>
              </form>
            )}
            {/* Employer-only actions in panel */}
            {isEmployer && selectedJob?.postedBy?.toString() === userId && (
              <div style={{ marginTop: 18, display: "flex", gap: 8 }}>
                <button onClick={() => { editJob(selectedJob); setShowModal(true); }} style={{ background: "#0b72ff", color: "#fff", padding: "8px 12px", borderRadius: 8, border: "none", cursor: "pointer" }}>
                  ✏️ Edit
                </button>
                <button onClick={() => deleteJob(selectedJob._id)} style={{ background: "#ef4444", color: "#fff", padding: "8px 12px", borderRadius: 8, border: "none", cursor: "pointer" }}>
                  🗑 Delete
                </button>
              </div>
            )}
          </div>
        </aside>
     </div>
      {/* ---------- Create/Edit Modal (same as before) ---------- */}
      {showModal && (
        <div onClick={() => setShowModal(false)} style={{ position: "fixed", zIndex: 2000, inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px) saturate(120%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: "min(920px, 96%)", maxHeight: "90vh", overflowY: "auto", borderRadius: 14, padding: 22, background: "linear-gradient(180deg, rgba(12,16,32,0.95), rgba(10,12,28,0.92))", boxShadow: "0 20px 60px rgba(2,6,24,0.6), 0 2px 8px rgba(11,114,255,0.08)", color: "#f3f4f6", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <h2 style={{ margin: 0 }}>{editingJobId ? "Edit Job" : "Create Job"}</h2>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => { setShowModal(false); setEditingJobId(null); }} style={{ background: "linear-gradient(90deg,#06b6d4,#0b72ff)", border: "1px solid rgba(255,255,255,0.06)", color: "#fff", padding: "8px 10px", borderRadius: 10, cursor: "pointer" }}>
                  Close
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10 , }}>
              <input type="text" placeholder="Title" value={formData.title} required onChange={(e) => setFormData({ ...formData, title: e.target.value })} style={modalInputStyle} />
              <input type="text" placeholder="Company" value={formData.company} required onChange={(e) => setFormData({ ...formData, company: e.target.value })} style={modalInputStyle} />
              <div style={{ display: "flex", gap: 10 }}>
                <input type="text" placeholder="Location" value={formData.location} required onChange={(e) => setFormData({ ...formData, location: e.target.value })} style={{ ...modalInputStyle, flex: 1 }} />
                <input type="text" placeholder="Salary" value={formData.salary} required onChange={(e) => setFormData({ ...formData, salary: e.target.value })} style={{ ...modalInputStyle, flex: 1 }} />
              </div>

              <textarea placeholder="Description" value={formData.description} required onChange={(e) => setFormData({ ...formData, description: e.target.value })} style={{ ...modalInputStyle, minHeight: 90 }} />

              <div style={{ display: "flex", gap: 10 }}>
                <input type="text" placeholder="Type (Full-time/Part-time)" value={formData.type} required onChange={(e) => setFormData({ ...formData, type: e.target.value })} style={{ ...modalInputStyle, flex: 1 }} />
                <input type="text" placeholder="Experience" value={formData.experience} required onChange={(e) => setFormData({ ...formData, experience: e.target.value })} style={{ ...modalInputStyle, flex: 1 }} />
              </div>

              <input type="text" placeholder="Logo URL" value={formData.logo} required onChange={(e) => setFormData({ ...formData, logo: e.target.value })} style={modalInputStyle} />
              <input type="text" placeholder="Qualification" value={formData.qualification} required onChange={(e) => setFormData({ ...formData, qualification: e.target.value })} style={modalInputStyle} />
              <textarea placeholder="Responsibilities" value={formData.responsibilities} required onChange={(e) => setFormData({ ...formData, responsibilities: e.target.value })} style={{ ...modalInputStyle, minHeight: 90 }} />

              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                
                {!formData.DueOn && (
                  <span
                    style={{color:"grey"}}
                  >
                    Due Date
                  </span>
                )}
                <input type="date" placeholder="Due Date" value={formData.DueOn} required onChange={(e) => setFormData({ ...formData, DueOn: e.target.value })} style={{ ...modalInputStyle, flex: 1 }} />
                <label style={{ fontSize: 14, color: "#ddd" }}>
                <input type="checkbox" checked={formData.isDeleted} onChange={(e) => setFormData({ ...formData, isDeleted: e.target.checked })} style={{ marginRight: 8 }}/>Mark as Deleted (Hide from Job Listings)</label>
                <button type="submit" style={{ background: "linear-gradient(90deg,#06b6d4,#0b72ff)", color: "#fff", border: "none", padding: "10px 14px", borderRadius: 10, cursor: "pointer" }}>
                  {editingJobId ? "Update Job" : "Create Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <Footer />
    </>
  );
}

export default Jobs;
