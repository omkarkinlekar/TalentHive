import React from "react";
import "./About.css";
import Footer from "../components/Footer";

const stats = [
  { value: "500K+", label: "Registered Professionals" },
  { value: "10K+", label: "Jobs Posted" },
  { value: "80%", label: "Successful Placements" },
];
const savedData = JSON.parse(sessionStorage.getItem("loginData") || "null");
const isLoggedIn = savedData && savedData.email && savedData.email.trim() !== "";

const team = [
  { name: "Oliv Fernandes", title: "Founder & CEO", img: "https://i.pravatar.cc/300?img=32" },
  { name: "Stephen Rodreguise", title: "Head of Product", img: "https://i.pravatar.cc/300?img=12" },
  { name: "Victoria Pinto", title: "CTO", img: "https://i.pravatar.cc/300?img=5" },
  { name: "Basir Khan", title: "Head of People", img: "https://i.pravatar.cc/300?img=15" },
  { name: "Sofia Sterlin", title: "Head of Employer Success", img: "https://i.pravatar.cc/300?img=25" },
  { name: "Roger Menezes", title: "Design Lead", img: "https://i.pravatar.cc/300?img=8" },
];

export default function About() {
  return (
    <main className="th-about">
      {/* HERO */}
      <section className="hero">
        <div className="hero-inner">
            <h1 className="hero-title">About TalentHive</h1>
            <p className="hero-sub">
                We connect talented professionals with forward-thinking employers to build better futures.
                TalentHive is a modern job marketplace focused on simplicity, speed and fairness.
            </p>
            <div className="hero-ctas">
                <button
                    className="btn btn-primary"
                    onClick={() => {
                        if (!isLoggedIn) {
                        window.location.href = "/signup";
                        } else {
                        window.location.href = "/dashboard";
                        }
                    }}
                    >
                    Get Started
                </button>
                <button
                className="btn btn-ghost"
                onClick={() => (window.location.href = "/jobs")}
                >
                Browse Jobs
                </button>
            </div>
        </div>

      </section>

      {/* OUR STORY + MISSION */}
      <section className="container story">
        <div className="split">
          <div className="split-left">
            <h2>Our Story</h2>
            <p>
              TalentHive began with a simple idea — job search should be human, fast and reliable.
              We built a platform that prioritizes real outcomes: meaningful jobs for candidates and
              high-quality hires for companies.
            </p>
            <h3>Mission</h3>
            <p>
              To simplify the hiring journey using smart matching, transparent tools, and dedicated
              support so everyone can find the right fit.
            </p>
          </div>
          <div className="split-right">
            <h3>Vision</h3>
            <p>
              To be the leading career marketplace where skills meet opportunity and organizations
              thrive through better hiring decisions.
            </p>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats">
        <div className="stats-inner container">
          {stats.map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="container what-we-do">
        <h2>What We Do</h2>
        <div className="grid-3">
          <div className="feature">
            <h4>Smart Matching</h4>
            <p>We use data-driven matching to show the most relevant jobs and candidates quickly.</p>
          </div>
          <div className="feature">
            <h4>Employer Tools</h4>
            <p>Powerful tools for screening, messaging and analytics that save hiring teams time.</p>
          </div>
          <div className="feature">
            <h4>Candidate Support</h4>
            <p>Resources and guidance to help professionals prepare, apply and succeed.</p>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="container why">
        <h2>Why TalentHive</h2>
        <div className="why-grid">
          <div className="feature">
            <h4>People First</h4>
            <p>We treat job seekers and employers as partners — not just listings or resumes.</p>
          </div>
          <div className="feature">
            <h4>Integrity & Transparency</h4>
            <p>Clear processes, honest communication and trusted outcomes are core to what we do.</p>
          </div>
          <div className="feature">
            <h4>Speed & Precision</h4>
            <p>Matching algorithms and curated networks help you find what you need faster.</p>
          </div>
        </div>
      </section>

      {/* TEAM GRID */}
      <section className="container team">
        <h2>Meet Our Leadership</h2>
        <p className="team-sub">
          A small group of builders, product people and talent advocates — focused on making hiring better.
        </p>

        <div className="team-grid">
          {team.map((member, idx) => (
            <div key={idx} className="team-card">
              <div className="team-photo-wrapper">
                <img src={member.img} alt={`${member.name}`} className="team-photo" />
              </div>
              <div className="team-info">
                <h4 className="team-name">{member.name}</h4>
                <p className="team-title">{member.title}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <Footer/>
    </main>
  );
}
