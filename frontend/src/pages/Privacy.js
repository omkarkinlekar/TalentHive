import React from "react";
import { useNavigate } from "react-router-dom";
import "../layout/dashboard.css";

function PrivacyPolicy() {
  const navigate = useNavigate();
  const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
  const isLoggedIn = savedData && savedData.email && savedData.email.trim() !== "";

  const handleOk = () => {
    navigate("/signup"); // Redirects back while keeping sessionStorage intact
  };
  const handleClick = () => {
    if (!isLoggedIn) {
      handleOk(); // your existing logic
    } else {
      navigate(-1); // go back to previous page
    }
  };
  return (
    <div style={{ maxWidth: "900px", margin: "40px auto", padding: "0 20px", fontFamily: "Inter, sans-serif", lineHeight: "1.7", color: "#111827" }}>
      <h1 style={{ fontSize: "32px", fontWeight: "700", marginBottom: "20px" }}>Privacy Policy</h1>
      
      <p>At <strong>TalentHive</strong>, we value your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, and safeguard your data when you use our job portal.</p>
      
      <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "10px" }}>1. Information We Collect</h2>
      <ul>
        <li><strong>Personal Information:</strong> Name, email address, phone number, resume, and other information you provide when creating an account.</li>
        <li><strong>Job Applications:</strong> Details of jobs you apply for through TalentHive.</li>
        <li><strong>Usage Data:</strong> IP address, browser type, pages visited, and time spent on our site for analytics purposes.</li>
      </ul>
      
      <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "10px" }}>2. How We Use Your Information</h2>
      <ul>
        <li>To provide and improve our job portal services.</li>
        <li>To communicate with you regarding your account, job alerts, and notifications.</li>
        <li>To personalize your experience and recommend relevant jobs.</li>
        <li>To comply with legal obligations and prevent fraudulent activity.</li>
      </ul>
      
      <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "10px" }}>3. Sharing Your Information</h2>
      <p>We do not sell or rent your personal information. We may share your information with:</p>
      <ul>
        <li>Employers and recruiters for job applications.</li>
        <li>Service providers who assist with platform operations (e.g., cloud hosting, analytics).</li>
        <li>Legal authorities, when required by law.</li>
      </ul>
      
      <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "10px" }}>4. Data Security</h2>
      <p>We implement industry-standard security measures to protect your personal information. However, no method of transmission over the Internet is completely secure.</p>
      
      <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "10px" }}>5. Cookies</h2>
      <p>We use cookies and similar technologies to enhance your experience, analyze site traffic, and understand user behavior. You can control cookies through your browser settings.</p>
      
      <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "10px" }}>6. Your Rights</h2>
      <p>You have the right to access, update, or delete your personal information. You may also unsubscribe from email communications at any time.</p>
      
      <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "10px" }}>7. Changes to This Policy</h2>
      <p>We may update this Privacy Policy from time to time. Updates will be posted on this page with the date of the latest revision.</p>
      
      <h2 style={{ fontSize: "24px", marginTop: "30px", marginBottom: "10px" }}>8. Contact Us</h2>
      <p>If you have any questions or concerns about this Privacy Policy, please contact us at: <a href="mailto:talenthive0@gmail.com" style={{ color: "#2563eb", textDecoration: "underline" }}>talenthive0@gmail.com</a></p>
        <div class="button-container">
            <button
            onClick={handleClick}
            style={{
                marginTop: "30px",
                backgroundColor: "#2563eb",
                color: "white",
                border: "none",
                padding: "10px 25px",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "16px",
            }}
            >
            OK
            </button>
        </div>
    </div>
  );
}

export default PrivacyPolicy;
