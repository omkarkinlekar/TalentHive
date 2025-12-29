// src/pages/Dashboard.js
import React, { useEffect, useState , useRef} from "react";
import Sidebar from "../layout/Sidebar";
import Topbar from "../layout/Topbar";
import { Link } from "react-router-dom";
import "../layout/dashboard.css";
import Footer from "../components/Footer"
import { Clock } from "lucide-react";
import { FaEnvelope, FaPhone } from "react-icons/fa";

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [savedJobs, setSavedJobs] = useState([]); // store job IDs
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
  const token = savedData?.token || null;
  const isLoggedIn = savedData && savedData.email && savedData.email.trim() !== "";
  const [applications, setApplications] = useState([]);
  const userId = savedData?.id;
  const role = savedData?.role;
  const [jobSeekerProfiles, setJobSeekerProfiles] = useState({});

  // helper to create auth headers
  const authHeaders = () => (token ? { Authorization: `Bearer ${token}` } : {});
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);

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

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/interview/${userId}`);
        const data = await res.json();
        console.log("Fetched interview data:", data); // 👈 Check this
        setUpcomingInterviews(data || []);
        if (data?.length > 0) setCurrentDate(data[0].date);
      } catch (err) {
        console.error("Error fetching upcoming interviews:", err);
        setUpcomingInterviews([]);
      }
    };

    if (isLoggedIn) fetchInterviews();
  }, [userId, isLoggedIn]);

  useEffect(() => {
    fetchJobs();
    if (isLoggedIn) fetchSavedJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // const fetchJobs = async () => {
  //   setIsLoading(true);
  //   try {
  //     const res = await fetch("/api/jobs");
  //     if (!res.ok) throw new Error("Failed to fetch jobs");
  //     const data = await res.json();
  //     if (!data || data.length === 0) {
  //       setJobs([]);   // explicitly store an empty array
  //       return;
  //     }
  //     setJobs(data);
  //   } catch (err) {
  //     console.error(err);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  const fetchJobs = async () => {
  setIsLoading(true);
  try {
    let url = "/api/jobs";
    if (role === "Employer" && userId) {
      // only fetch jobs posted by this employer
      url = `http://localhost:5000/api/jobs/employer/${userId}`;
    }

    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch jobs");
    const data = await res.json();

    setJobs(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error("Error fetching jobs:", err);
    setJobs([]);
  } finally {
    setIsLoading(false);
  }
};

  useEffect(() => {
    const fetchApplications = async () => {
      const url =
          role === "Employer"
            ? "http://localhost:5000/api/apply/employer/applications"
            : "http://localhost:5000/api/apply/my-applications";
      try {
        const res = await fetch(url, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": userId,
          },
        });

        if (!res.ok) {
          console.error("Failed to load applications:", res.status);
          setApplications([]); // fallback
          return;
        }

        const data = await res.json();
        console.log("Raw applications response:", data);

        let apps = [];

        if (Array.isArray(data)) {
          apps = data;
        } else if (Array.isArray(data.data)) {
          apps = data.data;
        } else if (Array.isArray(data.applications)) {
          apps = data.applications;
        } else if (data && typeof data === "object") {
          // if it's a single application object, wrap it
          // find array-like properties or wrap object
          // e.g. { application: {...} }
          const maybeArray = Object.values(data).find(v => Array.isArray(v));
          if (Array.isArray(maybeArray)) {
            apps = maybeArray;
          } else {
            // fallback: wrap single object if it looks like an application
            // Basic heuristic: has _id or jobId or status
            if (data._id || data.jobId || data.status) {
              apps = [data];
            } else {
              apps = [];
            }
          }
        }

        console.log("Normalized applications:", apps);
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
        console.error("Error fetching applications:", err);
        setApplications([]); // ensure it's an array on error
      }
    };

    fetchApplications();
    // include userId in deps so it refetches when userId changes
  }, [userId]);

  // Group recent applications by date
  const groupedApplications = applications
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
    }, {});

  const fetchSavedJobs = async () => {
    try {
      if (!userId) return;

      const res = await fetch(`http://localhost:5000/api/saved/${userId}`);
      if (!res.ok) {
        console.warn("Failed to fetch saved jobs:", res.status);
        return;
      }

      const data = await res.json(); // this is an array of job objects
      setSavedJobs(data);
    } catch (err) {
      console.error("Error fetching saved jobs:", err);
    }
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

  // quick stats (sample aggregations)
  const totalApplied = applications.length;//jobs.filter((j) => j.applied).length;
  const interviewed = applications.filter(a => a.status === "interviewed" || a.status === "hired").length;//jobs.filter((j) => j.status === "Interviewed").length;
  const not_interviewed = totalApplied - interviewed;
  const not_interviewed_percent = totalApplied ? Math.round((not_interviewed / totalApplied) * 100) : 0;
  const interviewed_percent = totalApplied ? Math.round((interviewed / totalApplied) * 100) : 0;

  const [currentDate, setCurrentDate] = useState("");
  const scrollRef = useRef(null);
  const getInitial = (name) => (name ? name.charAt(0).toUpperCase() : "?");

  const scrollInterviews = (direction) => {
    const container = scrollRef.current;
    if (container) {
      const scrollAmount = 240; // roughly one box width
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Track visible interview to update date
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      const boxes = Array.from(container.querySelectorAll(".interview-box"));
      const containerRect = container.getBoundingClientRect();

      for (const box of boxes) {
        const boxRect = box.getBoundingClientRect();
        // Check if the box is mostly visible
        if (boxRect.left >= containerRect.left && boxRect.right <= containerRect.right + 100) {
          const index = boxes.indexOf(box);
          setCurrentDate(upcomingInterviews[index].date);
          break;
        }
      }
    };
    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [upcomingInterviews]);

  const angleInterviewed = (2 * Math.PI * (interviewed_percent / 100 / 2)) - Math.PI / 2;
  const xInterviewed = 18 + 15 * Math.cos(angleInterviewed);
  const yInterviewed = 18 + 15 * Math.sin(angleInterviewed);

  const angleUnsuitable = (2 * Math.PI * (not_interviewed_percent / 100 / 2)) - Math.PI / 2;
  const xUnsuitable = 18 + 15 * Math.cos(angleUnsuitable);
  const yUnsuitable = 18 + 15 * Math.sin(angleUnsuitable);

  // collect all job IDs the user has applied to
  const appliedJobIds = applications.map(app => 
    typeof app.jobId === "object" ? app.jobId._id : app.jobId
  );

  return (
    <div className="dashboard-root">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className={`overlay ${sidebarOpen ? "visible" : ""}`} onClick={() => setSidebarOpen(false)} />

      <div className="main-column">
        <Topbar onMenuClick={() => setSidebarOpen(true)} search={search} setSearch={setSearch} />

        <main className="dashboard-container">
          <div className="dashboard-header">
            <h1>Dashboard</h1>
            <p className="muted">Take's a look at your monthly job search application.</p>
          </div>

          <section className="stats-grid">
            <div className="stat-box">
              <div className="stat-item">
                <div className="stat-icon applied">
                  <i className="fas fa-briefcase"></i>
                </div>
                <div className="stat-number">{totalApplied || 0}</div>
                <div className="stat-label">Total Job Applied</div>
              </div>
              <div className="stat-item">
                <div className="stat-icon interviewed">
                  <i className="fas fa-user-check"></i>
                </div>
                <div className="stat-number alt">{interviewed || 0}</div>
                <div className="stat-label">Interviewed</div>
              </div>
            </div>

            {/* Job Applied donut chart */}
            <div className="card donut-card">
              <h3>Job Applied</h3>
              <div className="donut-container">
                <div className="donut-wrap">
                  
                  <svg viewBox="0 0 36 36" className="circular-chart">
                    <path className="circle-bg"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />

                    <path className="circle unsuitable-segment"
                      strokeDasharray={`${not_interviewed_percent}, 100`}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />

                    <path className="circle interviewed-segment"
                      strokeDasharray={`${interviewed_percent}, 100`}
                      strokeDashoffset={-not_interviewed_percent}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />

                    {/* === Percentage Labels on the Circle === */}
                    {/* Interviewed Label */}
                    <circle
                      cx={xInterviewed}
                      cy={yInterviewed}
                      r={4}               // radius of the background circle
                      fill="#f3f4f7ff"       // same color as segment or any bg color
                    />
                    <text
                      x={xInterviewed}
                      y={yInterviewed}
                      className="arc-label interviewed-label"
                    >
                      {interviewed_percent}%
                    </text>

                    {/* Unsuitable Label */}
                    <circle
                      cx={xUnsuitable}
                      cy={yUnsuitable}
                      r={4}
                      fill="#f3f4f7ff"       // same color as segment or any bg color
                    />
                    <text
                      x={xUnsuitable}
                      y={yUnsuitable}
                      className="arc-label unsuitable-label"
                    >
                      {not_interviewed_percent}%
                    </text>
                  </svg>
                </div>

                {/* Legend */}
                <div className="legend">
                  <div className="legend-item"><span className="dot dot-blue"></span> Interviewed</div>
                  <div className="legend-item"><span className="dot dot-gray"></span> Unsuitable</div>
                </div>
              </div>
              <Link to="/applications" className="link-inline">View All Job Applied →</Link>
            </div>
            <div className="card interview-card">
              <div className="interview-header">
                <h2>Upcoming Interview</h2>
              </div>

              <div className="interview-subheader">
                <div className="interview-date">{currentDate}</div>
                <div className="scroll-buttons">
                  <button onClick={() => scrollInterviews("left")}>&lt;</button>
                  <button onClick={() => scrollInterviews("right")}>&gt;</button>
                </div>
              </div>
              <div className="interview-list" id="interviewScroll" ref={scrollRef}>
                {upcomingInterviews.length > 0 ? (
                  upcomingInterviews.map((item, index) => {
                    let displayImage = "";
                    let displayName = "";

                    if (role === "Employer") {
                      // Employer view — show candidate info
                      const candidateId = String(item.candidateId?._id);
                      console.log("job seeker",candidateId)
                      const candidateProfile = jobSeekerProfiles[candidateId];
                      if (!candidateProfile) {
                        fetchJobSeekerProfile(candidateId); // lazy load if missing
                      }
                      console.log(candidateProfile)
                      displayImage = candidateProfile?.profilePicture || "https://i.pravatar.cc/60";
                      console.log("profile pic",displayImage)
                      displayName = candidateProfile?.fullName || item.candidateName || "Candidate";
                    } else {
                      // Job Seeker view — show company info
                      displayImage =
                        item.companyLogo ||
                        item.jobLogo ||
                        item.jobId?.logo ||               // 🟢 add this line
                        "https://via.placeholder.com/60";
                      displayName =
                        item.company ||
                        item.companyName ||
                        item.jobId?.company ||            // 🟢 add this line
                        "Company";
                    }
                    return (
                      <div className="interview-box" key={index}>
                        {displayImage ? (
                          <img
                            src={displayImage}
                            alt={displayName}
                            style={{
                              width: "50px",
                              height: "50px",
                              objectFit: "cover",
                              borderRadius: "50%",
                              border: "2px solid #2563eb",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "50px",
                              height: "50px",
                              borderRadius: "50%",
                              backgroundColor: "#2563eb",
                              color: "white",
                              fontWeight: "bold",
                              fontSize: "20px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {getInitial(displayName)}
                          </div>
                        )}

                        <div className="interview-info">
                          <div className="name">{displayName}</div>
                          <div className="muted">{item.position}</div>
                          <div className="muted time">
                            {item.date} • {item.time}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="no-interview">No upcoming interviews</p>
                )}
              </div>
              {role === "Job Seeker" ? (
                <Link style={{ paddingTop: "10px" }} to="/interview" className="link-inline">
                  View Interview Schedule →
                </Link>
              ) : (
                <Link style={{ paddingTop: "10px" }} to="/interview" className="link-inline">
                  Interview Schedule →
                </Link>
              )}
            </div>
          </section>

          <section className="content-row">
            <div className="left-col">
              <div className="card">
                <h3>Recent Applications History</h3>
                <div className="history-list">
                  {/* ================= JOB SEEKER VIEW ================= */}
                  {role === "Job Seeker" ? (
                    Array.isArray(applications) && applications.length > 0 ? (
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
                            <div
                              key={app._id}
                              className="history-item"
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
                    )
                  ) : (
                    /* ================= EMPLOYER VIEW ================= */
                    <>
                      {Array.isArray(applications) && applications.length > 0 ? (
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
                                    <img
                                      src={
                                        jobSeekerProfiles[app.userId?._id || app.userId]?.profilePicture ||
                                        "https://i.pravatar.cc/60"
                                      }
                                      alt={app.userId?.name || "Candidate"}
                                      style={{
                                        borderRadius: "50%",
                                        objectFit: "cover",
                                        border: "2px solid #ddd",
                                        width: "50px",
                                        height: "50px",
                                      }}
                                    />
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
                                  gap: "8px",
                                  flexWrap: "wrap",
                                }}
                              >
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
                        <p className="muted">No candidates have applied yet.</p>
                      )}
                    </>
                  )}
                </div>
                <Link to="/applications" className="link-inline">View All Applications History →</Link>
              </div>
          </div>
          {role === "Job Seeker" && (
            <aside className="right-col">
              <div className="card">
                <h3>Saved Jobs</h3>
                <div className="saved-list">
                  {savedJobs.length === 0 ? (
                    <div className="muted">
                      You have no saved jobs — save some to see them here.
                    </div>
                  ) : (
                    savedJobs.map((job) => {
                      const daysLeft = Math.ceil(
                          (new Date(job.DueOn) - new Date()) / (1000 * 60 * 60 * 24)
                      );
                      const isExpired = daysLeft < 0;
                      const appliedJobIds = applications.map(app =>
                        typeof app.jobId === "object" ? app.jobId._id : app.jobId
                      );
                      const hasApplied = appliedJobIds.includes(job._id)

                      // Determine text
                      const daysLeftText = isExpired
                          ? "Expired"
                          : hasApplied
                          ? `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`
                          : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left to apply`;

                      return (
                          <div key={job._id} className="saved-item">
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
                <Link to="/saved" className="link-inline">View All Saved Jobs →</Link>
              </div>
            </aside>)}
          </section>

        </main>
      </div>
      <Footer/>
      {!isLoggedIn && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0, 0, 0, 0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 999, backdropFilter: "blur(4px)" }}>
            <div style={{ backgroundColor: "#fff", padding: "25px 35px", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.3)", textAlign: "center", width: "400px" }}>
              <h2 style={{ marginBottom: "10px" }}>Login Required</h2>
              <p>You must log in to view Dashboard.</p>
              <Link to="/login" style={{ backgroundColor: "#2563eb", color: "#fff", padding: "10px 20px", borderRadius: "6px", textDecoration: "none", fontWeight: "bold", display: "inline-block", marginTop: "15px" }}>
                Go to Login
              </Link>
            </div>
          </div>
        )}
    </div>
  );
}

export default Dashboard;
