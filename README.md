<div align="center">

<img src="TalentHive Logo Design.png" alt="TalentHive Logo" width="200" height="200">  

<h2>🚀 TalentHive — Smart Job & Internship Portal</h2>

[![React](https://img.shields.io/badge/Frontend-React.js-61DAFB?logo=react&logoColor=white)](https://reactjs.org)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com)
[![Express.js](https://img.shields.io/badge/API-Express.js-000000?logo=express&logoColor=white)](https://expressjs.com)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

## 🌟 Overview  
**TalentHive** is a modern full-stack **job and internship portal** designed to connect **job seekers** and **employers** seamlessly.  
Built using the **MERN stack (MongoDB, Express.js, React.js, Node.js)**, it provides a smooth workflow — from profile creation and job applications to interview scheduling and dashboard management.

---

## ✨ Features  

### 👨‍💼 Job Seekers  
- Create and update your professional profile  
- Browse and apply for jobs or internships  
- Track application statuses in real time  
- View scheduled interviews  

### 🏢 Employers  
- Post and manage job & internship listings  
- View applicants and shortlist candidates  
- Schedule and update interviews  
- Access an intuitive hiring dashboard  

### 🛡️ Admins  
- Manage all users (seekers and employers)  
- Approve, edit, or delete job listings  
- Monitor platform activity efficiently  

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

## ⚙️ Installation Guide  

### 🖥️ Prerequisites  
Ensure the following are installed on your system:  
- [Node.js](https://nodejs.org/) (v18 or higher)  
- [MongoDB](https://www.mongodb.com/) or [MongoDB Atlas](https://www.mongodb.com/atlas) account  
- [Git](https://git-scm.com/)  

---

### 🔧 Backend Setup  

```bash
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
```
---

### 🔧 Frontend Setup
```bash
cd ../frontend

# Install dependencies
npm install

# Start frontend
npm start
```



