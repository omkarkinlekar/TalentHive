<div align="center">

# <img src="TalentHive Logo Design.png" alt="Logo" width="100" height="100"> TalentHive  
### 🚀 Smart Job & Internship Portal  

</div>

[![React](https://img.shields.io/badge/Frontend-React.js-61DAFB?logo=react&logoColor=white)](https://reactjs.org)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com)
[![Express.js](https://img.shields.io/badge/API-Express.js-000000?logo=express&logoColor=white)](https://expressjs.com)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 🌟 Overview  
**TalentHive** is a full-stack job and internship portal that bridges the gap between **job seekers** and **employers**.  
Built using the **MERN stack (MongoDB, Express.js, React.js, Node.js)**, it enables a smooth workflow — from creating profiles to applying for jobs, scheduling interviews, and managing listings.

---

## ✨ Features  

### 👨‍💼 Job Seekers  
- Create & update your professional profile  
- Browse and apply for jobs & internships  
- Track application statuses  
- View scheduled interviews  

### 🏢 Employers  
- Post job & internship listings  
- View and manage applicants  
- Schedule and update interviews  
- Access hiring dashboard  

### 🛡️ Admins  
- Manage users (seekers, employers)  
- Approve, edit, or delete job listings  
- Monitor system activity  

---

## 🧩 Tech Stack  

| Layer | Technology |
|-------|-------------|
| **Frontend** | React.js, React Router, CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (Mongoose) |
| **Authentication** | authtoken, bcrypt |
| **File Uploads** | Multer |
| **Real-Time Updates** | Socket.IO |

---


---

## ⚙️ Installation Guide  

### 🖥️ Prerequisites  
Make sure you have installed:  
- [Node.js](https://nodejs.org/) (v18 or higher)  
- [MongoDB](https://www.mongodb.com/) or MongoDB Atlas account  
- [Git](https://git-scm.com/)  

---

### 🔧 Backend Setup  

# Clone the repository
git clone https://github.com/omkarkinlekar/TalentHive.git
cd TalentHive/backend

# Install dependencies
npm install

# Create a .env file in /backend directory
PORT=5000
MONGO_URI=<your_mongodb_connection_string>
JWT_SECRET=<your_secret_key>

# Start backend server
npm run dev

---

### 🔧 Frontend Setup

cd ../frontend

# Install dependencies
npm install

# Start frontend
npm start



