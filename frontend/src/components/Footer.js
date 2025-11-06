import React from "react";
import { FaTwitter, FaLinkedin, FaFacebook } from "react-icons/fa";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-col about">
          <img src="/logo.png" alt="TalentHive" className="footer-logo" />
          <p>
            TalentHive — connecting talent with opportunity. Build your career with confidence.
          </p>
        </div>

        <div className="footer-col links">
          <h4>Company</h4>
          <ul>
            <li><a href="/about">About</a></li>
            <li><a href="/terms">Terms</a></li>
            <li><a href="/privacy">Privacy</a></li>
          </ul>
        </div>

        <div className="footer-col resources">
          <h4>Resources</h4>
          <ul>
            <li><a href="/dashboard">Dashboard</a></li>
            <li><a href="/jobs">Careers</a></li>
            <li><a href="/applications">Applications</a></li>
            <li><a href="/notifications">Notifications</a></li>
          </ul>
        </div>

        <div className="footer-col contact">
          <h4>Contact</h4>
          <p>Email: <a href="mailto:talenthive0@gmail.com">talenthive0@gmail.com</a></p>
          <div className="socials">
            <a aria-label="Twitter" href="#"><FaTwitter size={24} /></a>
            <a aria-label="LinkedIn" href="#"><FaLinkedin size={24} /></a>
            <a aria-label="Facebook" href="#"><FaFacebook size={24} /></a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div>© {new Date().getFullYear()} <strong>TalentHive</strong>. All rights reserved.</div>
      </div>
    </footer>
  );
}

export default Footer;
