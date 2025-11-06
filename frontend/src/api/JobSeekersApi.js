const JOBSEEKER_API = "http://localhost:5000/api/jobseeker";
const USER_API = "http://localhost:5000/api/auth"; // 👈 For main User model

// ✅ Get JobSeeker profile (extended info)
export const getUserProfile = async (id) => {
  const res = await fetch(`${JOBSEEKER_API}/${id}`);
  return res.json();
};

// ✅ Update JobSeeker profile
export const updateUserProfile = async (id, data) => {
  const res = await fetch(`${JOBSEEKER_API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

// ✅ Create new JobSeeker profile
export const createUserProfile = async (data) => {
  const res = await fetch(JOBSEEKER_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

// ✅ Get main User info (from /models/User.js)
export const getUserInfo = async (id) => {
  const res = await fetch(`${USER_API}/${id}`);
  if (!res.ok) {
    throw new Error("Failed to fetch user info");
  }
  return res.json();
};
