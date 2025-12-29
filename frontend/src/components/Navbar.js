// src/components/Navbar.js
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import "../layout/dashboard.css";
import NotificationBell from "./NotificationBell";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Load user from sessionStorage
  useEffect(() => {
    const storedUser = JSON.parse(sessionStorage.getItem("loginData"));
    console.log("Loaded user from sessionStorage:", storedUser); // <--- ✅ check here
    if (storedUser) setUser(storedUser);
  }, []);

  //storage listener
  useEffect(() => {
  const syncUser = () => {
    const storedUser = JSON.parse(sessionStorage.getItem("loginData"));
    // Force re-render by setting a new object reference
    setUser(storedUser ? { ...storedUser } : null);
  };

  window.addEventListener("login-state-change", syncUser);

  // Run once when Navbar mounts
  syncUser();

  return () => window.removeEventListener("login-state-change", syncUser);
}, []);


  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("loginData"); // ✅ changed to sessionStorage
    window.dispatchEvent(new Event("login-state-change"));
    setUser(null);
    navigate("/login");
  };

  const linkStyle = {
    textDecoration: "none",
    color: "#111",
    padding: "8px 16px",
    borderRadius: "6px",
    transition: "0.3s",
  };

  const activeStyle = {
    backgroundColor: "#2563eb",
    color: "#fff",
  };

  const getInitial = (name) => (name ? name.charAt(0).toUpperCase() : "?");

  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    const checkProfile = async () => {
      const savedData = JSON.parse(sessionStorage.getItem("loginData") || "{}");
      if (!savedData?.id || !savedData?.role) return;

      try {
        let res;
        if (savedData.role === "Job Seeker") {
          res = await fetch(`http://localhost:5000/api/jobseeker/${savedData.id}`);
        } else {
          res = await fetch(`http://localhost:5000/api/employer/${savedData.id}`);
        }

        const data = await res.json();
        setHasProfile(data && !data.message);
      } catch (err) {
        console.error("Profile check failed:", err);
        setHasProfile(false);
      }
    };

    // ✅ Run once when Navbar mounts
    checkProfile();

    // ✅ Re-run whenever sessionStorage changes (e.g. after profile creation)
    const handleLoginStateChange = () => checkProfile();
    window.addEventListener("login-state-change", handleLoginStateChange);

    return () => window.removeEventListener("login-state-change", handleLoginStateChange);
  }, []);

  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 30px",
        background: "linear-gradient(  #0a2157ff )",
        borderBottom: "1px solid #e5e7eb",
        position: "relative",
      }}
    >

      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <NavLink to="/dashboard">
          <img src="/logo.png" alt="logo" style={{ width: "150px", height: "50px", filter: "brightness(1.4)" }} />
        </NavLink>
      </div>

      {/* Right side */}
      <div>
        {!user ? (
          <>
            <NavLink
              to="/login"
              style={() => ({
                ...linkStyle,
                color: "white",
                ...((location.pathname === "/" || location.pathname === "/login")
                  ? activeStyle
                  : {}),
                marginRight: "10px",
                color: "white"
              })}
            >
              Log In
            </NavLink>

            <NavLink
              to="/signup"
              style={({ isActive }) => ({
                ...linkStyle,
                color: "white",
                ...(isActive ? activeStyle : {}),
                color: "white"
              })}
            >
              Sign Up
            </NavLink>
          </>
        ) : (
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          {/* Bell icon placeholder */}
          <NotificationBell></NotificationBell>

          {/* Profile dropdown */}
          <div ref={dropdownRef} style={{ position: "relative" }}>
            <div
              onClick={() => setDropdownOpen(!dropdownOpen)}
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                backgroundColor: "#2563eb",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "18px",
              }}
            >
              {user?.profilePic ? (
                <img
                  src={user.profilePic}
                  alt="Profile"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: "50%",
                  }}
                />
              ) : (
                getInitial(user?.name)
              )}
            </div>
            {dropdownOpen && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  marginTop: "20px",
                  background: "linear-gradient(  #0a2157ff )",
                  borderRadius:"8px",
                  border:"3px solid white",
                  color:"white",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                  minWidth: "160px",
                  zIndex: 10,
                }}
              >
                <div
                  style={{
                    padding: "10px 15px",
                    borderBottom: "1px solid #eee",
                    fontWeight: "600",
                  }}
                >
                  {user.name}
                </div>

                <button
                  style={{ ...dropdownBtn, color: "#f7f7f7ff", borderBottom: "1px solid #eee" }}
                  onClick={async () => {
                    const savedData = JSON.parse(sessionStorage.getItem("loginData") || "{}");
                    const role = savedData?.role;
                    console.log(role)
                    const userId = savedData?.id;

                    if (role === "Employer") {
                      // 👇 Employers always go to their profile
                      try {
                        // Try fetching their existing profile
                        const response = await fetch(`http://localhost:5000/api/employer/${userId}`);
                        const data = await response.json();

                        if (data && !data.message) {
                          // Profile exists → go to view profile page
                          navigate(`/employer-profile/${userId}`);
                        } else {
                          // No profile found → go to create profile page
                          navigate("/employer-profile");
                        }
                      } catch (err) {
                        console.error("Error checking profile:", err);
                        navigate("/jobseeker-profile"); // fallback
                      }
                    }

                    if (role === "Job Seeker") {
                      try {
                        // Try fetching their existing profile
                        const response = await fetch(`http://localhost:5000/api/jobseeker/${userId}`);
                        const data = await response.json();

                        if (data && !data.message) {
                          // Profile exists → go to view profile page
                          console.log(data)
                          navigate(`/jobseeker-profile/${userId}`);
                        } else {
                          // No profile found → go to create profile page
                          navigate("/jobseeker-profile");
                        }
                      } catch (err) {
                        console.error("Error checking profile:", err);
                        navigate("/jobseeker-profile"); // fallback
                      }
                    }
                  }}
                >
                  {hasProfile ? "View Profile" : "Create Profile"}
                </button>

                <button onClick={handleLogout} style={{ ...dropdownBtn, color: "#dc2626" }}>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </nav>
  );
}

const dropdownBtn = {
  width: "100%",
  background: "none",
  border: "none",
  textAlign: "left",
  padding: "10px 15px",
  cursor: "pointer",
  fontSize: "14px",
  transition: "0.2s",
};

export default Navbar;
