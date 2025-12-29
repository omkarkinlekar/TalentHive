import { Navigate } from "react-router-dom";

const SESSION_TIMEOUT = 10 * 60 * 1000; // 10 minutes

const isUserLoggedIn = () => {
  try {
    const savedData = JSON.parse(sessionStorage.getItem("loginData"));
    if (!savedData || !savedData.email || !savedData.timestamp) return false;

    const isExpired = Date.now() - savedData.timestamp > SESSION_TIMEOUT;
    if (isExpired) {
      sessionStorage.removeItem("loginData");
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error checking session:", error);
    return false;
  }
};

function ProtectedRoute({ children }) {
  const loggedIn = isUserLoggedIn();
  return loggedIn ? children : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
