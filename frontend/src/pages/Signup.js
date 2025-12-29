import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";

function Signup() {
  const SESSION_TIMEOUT = 10 * 60 * 1000; // ⏰ 10 minutes in milliseconds

  const getSavedData = () => {
    const savedData = JSON.parse(sessionStorage.getItem("signupData"));
    if (!savedData) return null;

    const isExpired = Date.now() - savedData.timestamp > SESSION_TIMEOUT;
    if (isExpired) {
      sessionStorage.removeItem("signupData");
      return null;
    }

    return savedData;
  };

  const saved = getSavedData();

  const [name, setName] = useState(saved?.name || "");
  const [email, setEmail] = useState(saved?.email || "");
  const [password, setPassword] = useState(saved?.password || "");
  const [role, setRole] = useState(saved?.role || "Job Seeker");

  // 🧠 Save form data + timestamp to sessionStorage whenever it changes
  useEffect(() => {
    const data = {
      name,
      email,
      password,
      role,
      timestamp: Date.now(),
    };
    sessionStorage.setItem("signupData", JSON.stringify(data));
  }, [name, email, password, role]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Account created successfully!");
        sessionStorage.removeItem("signupData"); // 🧹 Clear after success
      } else {
        alert(data.message || "Signup failed");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong");
    }
  };

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: "50px",
        }}
      >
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
            style={{
              width: "150px",
              height: "auto",
              marginBottom: "10px",
            }}
          />

          <h3 style={{ marginBottom: "20px", color: "#333" }}>
            Create an Account
          </h3>

          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{
              width: "95%",
              padding: "10px",
              margin: "10px 0",
            }}
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "95%",
              padding: "10px",
              margin: "10px 0",
            }}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: "95%",
              padding: "10px",
              margin: "10px 0",
            }}
          />

          <div
            style={{
              margin: "15px 0",
              textAlign: "left",
            }}
          >
            <label>
              <input
                type="radio"
                value="Job Seeker"
                checked={role === "Job Seeker"}
                onChange={(e) => setRole(e.target.value)}
                style={{ accentColor: "#2563eb" }}
              />{" "}
              Job Seeker
            </label>
            <label style={{ marginLeft: "20px" }}>
              <input
                type="radio"
                value="Employer"
                checked={role === "Employer"}
                onChange={(e) => setRole(e.target.value)}
                style={{ accentColor: "#2563eb" }}
              />{" "}
              Employer
            </label>
          </div>

          <p style={{ marginTop: "10px", color: "#555" }}>
            I agree to{" "}
            <Link
              to="/terms"
              style={{ color: "#2563eb", textDecoration: "none" }}
            >
              Terms & Conditions
            </Link>
          </p>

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
            Create Account
          </button>

          <p style={{ marginTop: "15px", color: "#555" }}>
            Already have an account?{" "}
            <Link
              to="/login"
              style={{ color: "#2563eb", textDecoration: "none" }}
            >
              Log in
            </Link>
          </p>
        </form>
      </div>
      <Footer />
    </>
  );
}

export default Signup;
