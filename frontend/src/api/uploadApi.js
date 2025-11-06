const API_URL = "http://localhost:5000/api/upload";

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(API_URL, {
    method: "POST",
    body: formData,
  });

  return res.json(); // returns { url: "http://localhost:5000/uploads/xxx.jpg" }
};
