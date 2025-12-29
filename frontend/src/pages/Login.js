import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import Footer from "../components/Footer";

function Login() {
  const navigate = useNavigate();
  const SESSION_TIMEOUT = 10 * 60 * 1000; // 10 minutes

  // 🔹 Check for saved session and expiry
  useEffect(() => {
    const savedData = JSON.parse(sessionStorage.getItem("loginData"));
    window.dispatchEvent(new Event("login-state-change")); // ✅ keep if you want sync on reload

    if (savedData) {
      const isExpired = Date.now() - savedData.timestamp > SESSION_TIMEOUT;
      if (isExpired) {
        sessionStorage.removeItem("loginData");
        console.log("Session expired, logging out.");
      } else {
        console.log("Session active for:", savedData.email);
      }
    }
  }, []);

  // 🔹 Login form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 🔹 Normal login handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const loginData = {id: data.user._id,name: data.user.name, email: data.user.email, timestamp: Date.now(), role: data.user.role};
        sessionStorage.setItem("loginData", JSON.stringify(loginData));
        window.dispatchEvent(new Event("login-state-change")); // ✅ ADDED

        alert(`Welcome back, ${data.user.name}!`);
        try {
          let profileResponse;
          if (data.user.role === "Job Seeker") {
            profileResponse = await fetch(`http://localhost:5000/api/jobseeker/${data.user._id}`);
          } else if (data.user.role === "Employer") {
            profileResponse = await fetch(`http://localhost:5000/api/employer/${data.user._id}`);
          }

          const profileData = await profileResponse.json();

          // ✅ Update sessionStorage with profile picture (if exists)
          if (profileData && !profileData.message && profileData.profilePicture) {
            const updatedData = {
              ...loginData,
              profilePic: profileData.profilePicture,
            };
            sessionStorage.setItem("loginData", JSON.stringify(updatedData));
            window.dispatchEvent(new Event("login-state-change")); // ✅ Notify Navbar to update
          }
        } catch (err) {
          console.error("Error fetching profile picture after login:", err);
        }
        navigate("/dashboard");
      } else {
        alert(data.message || "Login failed");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong during login");
    }
  };

  // 🔹 Google login success handler
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const token = credentialResponse.credential;

      const res = await fetch("http://localhost:5000/api/auth/google-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await res.json();

      if (res.ok) {
        const loginData = {id: data.user._id,name: data.user.name, email: data.user.email, timestamp: Date.now(),role: data.user.role};
        sessionStorage.setItem("loginData", JSON.stringify(loginData));
        console.log("✅ Session saved:", JSON.parse(sessionStorage.getItem("loginData")));
        window.dispatchEvent(new Event("login-state-change")); // ✅ ADDED

        alert(`Welcome back, ${data.user.name}!`);
        try {
          let profileResponse;
          if (data.user.role === "Job Seeker") {
            profileResponse = await fetch(`http://localhost:5000/api/jobseeker/${data.user._id}`);
          } else if (data.user.role === "Employer") {
            profileResponse = await fetch(`http://localhost:5000/api/jobs/employer/${data.user._id}`);
          }

          const profileData = await profileResponse.json();
          console.log(profileData)

          // ✅ Update sessionStorage with profile picture (if exists)
          if (Array.isArray(profileData) && profileData.length > 0) {
            const logo = profileData[0].logo;

            const updatedData = {
              ...loginData,
              profilePic: logo,
            };
            console.log("updated session",updatedData)
            sessionStorage.setItem("loginData", JSON.stringify(updatedData));
            console.log("✅ Session updated with profile pic:", JSON.parse(sessionStorage.getItem("loginData")));
            sessionStorage.setItem("loginData", JSON.stringify(updatedData));
            setTimeout(() => window.dispatchEvent(new Event("login-state-change")), 50);
          } else{
            const updatedData = {
              ...loginData,
              profilePic: profileData.profilePicture,
            };
            console.log("updated session",updatedData)
            sessionStorage.setItem("loginData", JSON.stringify(updatedData));
            console.log("✅ Session updated with profile pic:", JSON.parse(sessionStorage.getItem("loginData")));
            sessionStorage.setItem("loginData", JSON.stringify(updatedData));
            setTimeout(() => window.dispatchEvent(new Event("login-state-change")), 50);
          }
        } catch (err) {
          console.error("Error fetching profile picture after login:", err);
        }
        navigate("/dashboard");
      } else {
        alert(data.message || "Google login failed");
      }
    } catch (error) {
      console.error("Google login error:", error);
      alert("Something went wrong during Google login");
    }
  };

  // 🔹 Google login failure handler
  const handleGoogleError = () => {
    alert("Google sign-in failed. Please try again.");
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "center", marginTop: "50px" }}>
        <form
          style={{
            width: "400px",
            padding: "20px",
            border: "1px solid #ccc",
            borderRadius: "8px",
            textAlign: "center",
          }}
          onSubmit={handleSubmit}
        >
          <img
            src="/logo.png"
            alt="TalentHive Logo"
            style={{ width: "150px", height: "auto", marginBottom: "10px" }}
          />

          <h3 style={{ marginBottom: "20px", color: "#333" }}>Welcome Back</h3>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "95%", padding: "10px", margin: "10px 0" }}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "95%", padding: "10px", margin: "10px 0" }}
          />

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "10px",
              backgroundColor: "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              marginTop: "10px",
            }}
          >
            Log In
          </button>

          <div style={{ textAlign: "center", margin: "20px 0", color: "#555" }}>
            <strong>OR</strong>
          </div>

          <div style={{ display: "flex", justifyContent: "center" }}>
            <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} />
          </div>

          <p style={{ marginTop: "15px", color: "#555" }}>
            Don’t have an account?{" "}
            <Link to="/signup" style={{ color: "#2563eb", textDecoration: "none" }}>
              Sign up
            </Link>
          </p>
        </form>
      </div>
      <Footer />
    </>
  );
}

export default Login;
