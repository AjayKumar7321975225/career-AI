# CareerAI – AI-Based Job Portal & Career Development Platform

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) SaaS job portal and AI career intelligence platform built as a Final Year B.Tech Computer Science Engineering major project.

---

## Core Modules & Features

1. **Public Portal & Landing Page**
   - Modern Stripe/Linear-inspired SaaS UI with Light & Dark Mode
   - Global job search bar with keyword, location, and category filters
   - Live platform metrics, featured jobs, hiring companies directory, career resources, and FAQ

2. **Authentication & Role-Based Access Control**
   - Student, Recruiter, and Admin roles with JWT authentication and `bcryptjs` password hashing
   - Protected routes, forgot/reset password flow, profile completeness tracking, and avatar upload

3. **Student Workspace**
   - **Overview**: KPIs, Recharts application pipeline chart, upcoming interviews, AI recommendations
   - **Job Search & Tracking**: Multi-filter job explorer, bookmarking, resume upload/apply, duplicate-application prevention, status timeline
   - **AI Resume Analyzer**: PDF/DOCX/TXT text extraction (`pdf-parse`), skill extraction, ATS score, RadarChart breakdown, and job requirement comparison
   - **Transparent AI Job Recommendation Engine**: Weighted scoring across Skills (55%), Experience (20%), Location/Work Mode (15%), and Education/Preferences (10%)
   - **Skill Gap Analysis**: Role readiness score, market demand comparison chart, and upskilling roadmap
   - **AI Career Assistant**: Persistent chat interface for career roadmaps, resume tips, and guidance
   - **Interview Preparation**: Technical & HR question simulator with instant AI answer evaluation

4. **Recruiter Workspace**
   - Company profile & logo management
   - Create, edit, close, and delete job postings
   - Applicant pipeline management (`Applied` → `Under Review` → `Shortlisted` → `Interview` → `Selected`/`Rejected`)
   - One-click Interview Scheduler with automatic in-app & email notifications
   - Candidate talent pool search & Recharts recruitment analytics

5. **Admin Workspace**
   - Platform-wide analytics & Recharts charts
   - Student & Recruiter management (verify, activate/suspend, delete)
   - Job moderation queue (approve, reject, feature, or remove listings)
   - User-submitted platform reports resolution center

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, Lucide React, Axios, React Router DOM, Recharts
- **Backend**: Node.js, Express.js, JWT, bcryptjs, Multer, `pdf-parse`, Cloudinary (with local `/uploads` fallback), Nodemailer (with console demo fallback)
- **Database**: MongoDB + Mongoose

---

## Installation & Local Setup

### 1. Prerequisites
- Node.js v18+ (tested with v24)
- MongoDB Community Server running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 2. Install Dependencies
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` into `server/.env` and customize as needed:
```bash
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/careerai
JWT_SECRET=your_strong_secret_key

# Optional: Live AI API (runs in Smart Demo Mode if omitted)
AI_PROVIDER=openai
OPENAI_API_KEY=
GEMINI_API_KEY=

# Optional: Cloudinary (uses local /uploads folder if omitted)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional: SMTP Email Notifications (logs email previews in console if omitted)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
```

### 4. Seed Demo Data
```bash
cd server
npm run seed
```

### 5. Run Locally
Open two terminals:
```bash
# Terminal 1: Backend API (http://localhost:5000)
cd server
npm run dev

# Terminal 2: Frontend Vite App (http://localhost:5173)
cd client
npm run dev
```

---

## Demo Credentials (Seeded)

Password for all demo accounts: `Password@123`

- **Student**: `arjun.sharma@careerai.app`
- **Recruiter**: `ananya.iyer@careerai.app`
- **Admin**: `admin@careerai.app`
