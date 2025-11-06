import { useState } from "react";

function ForgotPassword() {
  const [email, setEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:5000/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Password reset link sent to your email!");
      } else {
        alert(data.message || "Failed to send reset link");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "80px" }}>
      <h2>Forgot Password</h2>
      <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
        <input
          type="email"
          placeholder="Enter your registered email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            width: "300px",
            padding: "10px",
            margin: "10px",
          }}
        />
        <br />
        <button
          type="submit"
          style={{
            backgroundColor: "#2563eb",
            color: "#fff",
            padding: "10px 20px",
            border: "none",
            borderRadius: "4px",
          }}
        >
          Send Reset Link
        </button>
      </form>
    </div>
  );
}

export default ForgotPassword;
