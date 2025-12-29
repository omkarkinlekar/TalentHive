// src/App.js
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import Navbar from "./components/Navbar";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import ForgotPassword from "./pages/ForgotPassword";
import Terms from "./pages/Terms";
import About from "./pages/About";
import Privacy from "./pages/Privacy";
import { SocketProvider } from "./context/SocketContext";
import NotificationsPage from "./pages/Notifications";
import Save from "./pages/SavedJobs";
import Applications from "./pages/Applications";
import Interview from "./pages/ScheduleInterview";
import JobSeeker from "./pages/JobSeekersProfile";
import ViewJobSeeker from "./pages/ViewJobSeekerProfile";
import Employer from "./pages/EmployerProfile";
import ViewEmployer from "./pages/ViewEmployerProfile";

function App() {
  return (
    <SocketProvider>
      <GoogleOAuthProvider clientId="95375527489-6mrsgkoh4i7ss325bou94mqop1l1oe7f.apps.googleusercontent.com">
        <Router>
          <Navbar></Navbar>
          <div>
            <Routes>
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/" element={<Login />} />
              <Route path="/login" element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/about" element={<About />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/applications" element={<Applications />} />
              <Route path="/saved" element={<Save />} />
              <Route path="/interview" element={<Interview />} />
              <Route path="/jobseeker-profile" element={<JobSeeker />} />
              <Route path="/jobseeker-profile/:id" element={<ViewJobSeeker />} />
              <Route path="/employer-profile" element={<Employer />} />
              <Route path="/employer-profile/:id" element={<ViewEmployer />} />
            </Routes>
          </div>
        </Router>
      </GoogleOAuthProvider>
    </SocketProvider>
  );
}

export default App;
