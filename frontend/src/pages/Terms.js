import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";

function Terms() {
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
    <div style={{ padding: "40px", lineHeight: "1.6", textAlign: "center" }}>
      <h2>Terms & Conditions</h2>
      <p>
        Welcome to <b>TalentHive</b>. By accessing or using our platform, you agree to the
        following terms:
      </p>

      <ul style={{ textAlign: "left", display: "inline-block" }}>
        <li>Users must provide accurate and truthful information during registration.</li>
        <li>Job postings and applications must comply with applicable laws and regulations.</li>
        <li>TalentHive reserves the right to modify or suspend accounts for misuse.</li>
        <li>Your data is stored securely and used only for recruitment-related purposes.</li>
      </ul>

      <p style={{ marginTop: "20px" }}>
        For full policy details, contact us at <b>talenthive0@gmail.com</b>.
      </p>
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
  );
}
<Footer/>
export default Terms;
