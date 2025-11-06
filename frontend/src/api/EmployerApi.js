const EMPLOYER_API = "http://localhost:5000/api/employer";
const USER_API = "http://localhost:5000/api/auth";

export const getEmployerProfile = async (id) => {
  const res = await fetch(`${EMPLOYER_API}/${id}`);
  return res.json();
};

export const createEmployerProfile = async (data) => {
  const res = await fetch(EMPLOYER_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const updateEmployerProfile = async (id, data) => {
  const res = await fetch(`${EMPLOYER_API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const getUserInfo = async (id) => {
  const res = await fetch(`${USER_API}/${id}`);
  if (!res.ok) throw new Error("Failed to fetch user info");
  return res.json();
};
