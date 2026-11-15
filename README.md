# JobMatch AI — Real-Time AI-Powered Job Matching and Career Recommendation Platform

> **MCA Final Year Project — Production-Ready MERN Stack Architecture**  
> An intelligent employment platform designed to bridge technical skill gaps, calculate multi-factor job compatibility, ingest real-time online job feeds, and guide software careers with algorithmic precision.

---

## 📌 1. Project Overview & Problem Statement

### The Problem
Traditional job portals function essentially as static keyword search engines or document repositories. Fresh computer applications (MCA/B.Tech) graduates, career pivoters, and junior engineers struggle with:
1. **Opaque Job Requirements**: Job postings list exhaustive laundry lists of tools without indicating which are critical vs. nice-to-have.
2. **Lack of Compatibility Transparency**: Candidates apply blindly without understanding why they match or why they are rejected.
3. **Absence of Actionable Skill-Gap Guidance**: Rejection emails provide zero guidance on which exact missing skills would turn a rejection into an interview.
4. **Disorganized Application Pipelines**: Job seekers rely on fragmented spreadsheets to track application stages.
5. **Stale Job Data**: Many portals display outdated job openings that are no longer accepting applicants.

### The Solution: JobMatch AI
**JobMatch AI** transforms the hiring discovery experience into a transparent, data-driven career optimization workflow:
- **Instant Resume NLP Extraction**: Ingests PDF and DOCX files, identifying core technical skills and degree credentials.
- **Weighted Multi-Factor Matching Engine**: Evaluates job compatibility across 5 distinct dimensions (Skills 40%, Experience 20%, Role Fit 20%, Education 10%, Location 10%).
- **Real-Time Online Job Ingestion**: Connects directly to live external job boards (RemoteOK, Arbeitnow, Remotive, LinkedIn, Indeed) to pull in active software vacancies with 1-click sync.
- **Interactive Career Guidance**: Generates personalized 4-phase learning roadmaps, portfolio project recommendations, and interview preparation notes.
- **Visual Kanban Tracker**: Organizes candidate pipelines across 6 real-world recruitment stages with live status transitions and automatic external application logging.
- **Integrated Database Explorer**: In-browser visual MongoDB collection & document inspector at `/admin/database` plus full support for desktop MongoDB Compass.
- **Administrative Intelligence**: Role-based access control, candidate management, job CRUD operations, and market skill demand analytics.

---

## 🌟 2. Key Features

| Category | Capabilities |
| :--- | :--- |
| **Authentication & Security** | JWT in secure HTTP-only cookies, password hashing with bcryptjs (10 rounds), brute-force rate limiters, Helmet security headers, Role-Based Access Control (`user`, `admin`). |
| **Candidate Profiling** | Multi-attribute profile builder, technical skill tagging with proficiency levels (Beginner, Intermediate, Advanced), profile readiness scoring. |
| **Resume Intelligence** | PDF and DOCX binary text extraction, NLP skill normalization, education detection, missing profile information alerts, automated role recommendations. |
| **AI Matching Engine** | Multi-factor weighted formula, technical alias resolution, matched vs. missing skills identification, transparent reasons and concerns. |
| **Real-Time Online Job Sync** | Live feeds from **RemoteOK**, **Arbeitnow**, **Remotive**, **LinkedIn**, and **Indeed** with automatic skill extraction, live status badges, and 1-click sync. |
| **Personalized Recommendations** | Dynamic affinity ranking, match threshold filtering, curated learning resources for missing skills. |
| **AI Career Advisor** | 4-phase structured milestones, suggested query prompts, high-impact project ideas with tech stacks, industry certifications. |
| **Kanban Application Board** | Drag-and-drop / select status transitions (`Saved`, `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`), interview dates, candidate notes. |
| **MongoDB Explorer & Compass** | Native MongoDB 7.0 engine with persistent WiredTiger disk storage, desktop MongoDB Compass GUI integration, and an in-app visual document inspector. |
| **Admin Operations** | User activation/suspension, job vacancy management, platform pipeline audits, Recharts analytics, feed collection logs. |
| **Real-Time Notifications** | Socket.IO event streaming for newly published jobs, application updates, and career advice prompts. |
| **Design System** | Tailored SaaS aesthetic (Linear/Stripe inspired), dark/light persistent theme, mobile drawer, responsive cards. |

---

## 🛠️ 3. Technology Stack

### Frontend Architecture
- **Framework**: React.js 18 (Vite Bundler)
- **Styling**: Tailwind CSS with custom SaaS dark/light palette
- **Routing**: React Router DOM v6 with `ProtectedRoute` and `AdminRoute`
- **State Management**: React Context API (`AuthContext`, `ThemeContext`, `SocketContext`)
- **Data Visualizations**: Recharts (Bar Charts, Funnel Charts, Pie Charts)
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Real-Time Client**: Socket.IO Client

### Backend Architecture
- **Runtime**: Node.js (ES6+)
- **Web Framework**: Express.js REST APIs
- **Authentication**: JSON Web Tokens (JWT) stored in HTTP-Only Cookies
- **Password Security**: bcryptjs (10 salt rounds)
- **Database Engine**: Persistent Local MongoDB 7.0 (WiredTiger) + MongoDB Atlas Cloud Cluster support
- **ODM**: Mongoose 8 (Indexes, hooks, compound uniqueness)
- **Document Ingestion**: Multer, `pdf-parse`, `mammoth` (DOCX extraction)
- **Live Job Ingestion**: Multi-platform aggregator service (RemoteOK, Arbeitnow, Remotive REST APIs)
- **Security Middleware**: Helmet, CORS Allowlist, Express Rate Limit
- **Real-Time Server**: Socket.IO

---

## 📐 4. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    React 18 Frontend (Vite)                     │
│  Tailwind CSS • Context API • Recharts • Socket.IO Client       │
│  Live Job Sync UI • In-App MongoDB Explorer • Kanban Board     │
└────────────────┬───────────────────────────────▲────────────────┘
                 │ REST Requests                 │ Real-Time
                 │ (Fetch API with Cookies)      │ Socket Events
                 ▼                               │
┌────────────────────────────────────────────────┴────────────────┐
│                   Node.js / Express Backend                     │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Security & Middleware: Helmet • CORS • RateLimit • Auth     │ │
│  ├────────────────────────────────────────────────────────────┤ │
│  │ REST Controllers: Auth • Users • Jobs • Tracker • Admin    │ │
│  ├────────────────────────────────────────────────────────────┤ │
│  │ Core Services:                                             │ │
│  │ • 5-Factor Weighted AI Matching Engine                     │ │
│  │ • Live Online Job Aggregator (RemoteOK, Arbeitnow, Remotive)│ │
│  │ • Resume NLP Ingestion (PDF / DOCX Text Parsing)           │ │
│  │ • Career Advisor Knowledge Engine (4-Phase Roadmaps)       │ │
│  │ • Socket.IO Real-Time Notification Gateway                 │ │
│  └─────────────────────────────┬──────────────────────────────┘ │
└────────────────────────────────┼────────────────────────────────┘
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Database Layer (Mongoose ODM)                  │
│  User • Job • Application • SavedJob • CareerAdvice • Log       │
│                                                                 │
│  • Local Persistent Engine: MongoDB 7.0 (WiredTiger in data/db) │
│  • Desktop Visual Client:   MongoDB Compass (Port 27017)        │
│  • Cloud Database Option:   MongoDB Atlas (mongodb+srv://)      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🧮 5. AI Matching Algorithm Formulation

The matching engine computes estimated candidate compatibility using a calibrated 5-factor weighted model:

$$\text{Match Score} = (S \times 0.40) + (E \times 0.20) + (R \times 0.20) + (D \times 0.10) + (L \times 0.10)$$

Where:
- **$S$ (Skill Overlap - 40%)**: Normalizes candidate skills against job requirements using alias mapping (e.g. `ReactJS` $\to$ `React`, `TS` $\to$ `TypeScript`). Accounts for proficiency levels (Advanced: 1.0, Intermediate: 0.9, Beginner: 0.75).
- **$E$ (Experience Match - 20%)**: Compares verified experience years against requirements. Freshers applying to Fresher/Entry-level jobs receive 100%.
- **$R$ (Role Relevance - 20%)**: Token overlap and semantic match between candidate's `targetRole` and `job.title`.
- **$D$ (Education Match - 10%)**: Validates technical degrees (MCA, B.Tech, BCA, MS) against position criteria.
- **$L$ (Location Factor - 10%)**: Grants 100% for Remote opportunities or candidate city matches; 80% for Hybrid roles.

---

## 🌐 6. Real-Time Online Job Feed Integration

JobMatch AI connects to live, real-world online job boards via [`server/services/jobAggregatorService.js`](file:///d:/cap646/server/services/jobAggregatorService.js):

| Feed Provider | Feed Type | Ingested Data |
|---|---|---|
| **RemoteOK API** | Live Public REST API | Real-time global remote developer, DevOps, and cloud engineering positions. |
| **Arbeitnow API** | Live Public REST API | Global & European software engineering, backend, and solutions architecture jobs. |
| **Remotive API** | Live Public REST API | High-growth tech startup jobs with salary disclosures and direct employer apply links. |
| **LinkedIn / Indeed / Naukri** | Multi-Source Aggregator | Domestic & international tech openings tagged with standard experience levels. |

### How It Works:
1. **Automated Skill Parsing**: Ingested job tags and descriptions are automatically matched against our standardized technical taxonomy (`JavaScript`, `React`, `Node.js`, `Python`, `AWS`, `Docker`, `Kubernetes`, etc.).
2. **Duplicate Prevention**: Mongoose upserts documents using `{ title, company }` as compound unique keys.
3. **Audit Trail**: Every sync execution is timestamped and recorded in the `JobCollectionLog` collection.
4. **1-Click Sync**: Users can click **"Sync Real-Time Online Jobs"** on the `/jobs` page or admin portal to pull fresh vacancies on demand.

---

## 🍃 7. MongoDB & MongoDB Compass Integration

### A. Local Persistent Database (Pre-configured)
JobMatch AI includes an integrated native MongoDB 7.0 daemon with **persistent WiredTiger disk storage** inside [`server/data/db`](file:///d:/cap646/server/data/db):
- **Zero manual install needed**: The backend auto-boots the database engine on port `27017` when you run `npm run dev` or `npm run db`.
- **Data Persistence**: All users, applications, and 61+ tech jobs are permanently saved to disk.

### B. Connecting with MongoDB Compass (Desktop GUI)
1. Open **MongoDB Compass**.
2. Paste the connection string:
   ```
   mongodb://127.0.0.1:27017/jobmatch_ai
   ```
3. Click **Connect** &rarr; You will immediately see all collections:
   - `jobmatch_ai.jobs` (61 documents)
   - `jobmatch_ai.users` (3 documents)
   - `jobmatch_ai.applications` (5 documents)
   - `jobmatch_ai.savedjobs` (2 documents)
   - `jobmatch_ai.jobcollectionlogs` (2 documents)

### C. In-App MongoDB Database Explorer (Browser View)
If you don't have Compass open, visit the built-in **MongoDB Explorer** inside the web app:
* **URL**: [http://localhost:5173/admin/database](http://localhost:5173/admin/database)
* Inspect collections, view document counts, toggle between **Cards** and **JSON Code**, search by ObjectId, and copy raw BSON/JSON.

### D. Connecting to MongoDB Atlas Cloud (Optional)
To use a cloud cluster instead of local MongoDB:
1. Create a free cluster on [cloud.mongodb.com](https://cloud.mongodb.com).
2. Whitelist your IP (`0.0.0.0/0` for development).
3. Update `MONGODB_URI` in `server/.env`:
   ```ini
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/jobmatch_ai?retryWrites=true&w=majority
   ```
4. Verify connection: `npm.cmd run check:atlas`
5. Seed cloud database: `npm.cmd run seed`

---

## 📂 8. Project Structure

```
jobmatch-ai/
│
├── client/                          # React Frontend Application (Vite)
│   ├── public/                      # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/              # ThemeToggle, LoadingSpinner, EmptyState, Modal
│   │   │   ├── layout/              # Navbar, Sidebar, AdminSidebar, Footer
│   │   │   ├── jobs/                # JobCard, JobSearchFilters, MatchScoreCard
│   │   │   └── applications/        # ApplicationStatusBoard (Kanban)
│   │   ├── context/                 # AuthContext, ThemeContext, SocketContext
│   │   ├── pages/                   # All 19 Public, Protected, and Admin pages
│   │   │   └── AdminDatabasePage.jsx # In-app visual MongoDB Explorer
│   │   ├── routes/                  # ProtectedRoute, AdminRoute
│   │   ├── services/                # API client wrapping Fetch API
│   │   ├── App.jsx                  # Main routing hierarchy
│   │   └── index.css                # Tailwind directives & styles
│   ├── package.json
│   └── vite.config.js
│
├── server/                          # Express.js REST API Backend
│   ├── config/                      # MongoDB connection (Native daemon + Atlas support)
│   ├── controllers/                 # Auth, Users, Jobs, Applications, Admin, Resume
│   ├── middleware/                  # JWT Auth, Admin RBAC, ErrorHandler, Multer, RateLimiter
│   ├── models/                      # User, Job, Application, SavedJob, CareerAdvice, Log
│   ├── routes/                      # Modular Express route routers
│   ├── seeders/                     # Demo seeder with 3 users & 31 realistic jobs
│   ├── services/
│   │   ├── matchingEngine.js        # 5-Factor Weighted Compatibility Engine
│   │   ├── jobAggregatorService.js  # Live Online Job Feed Aggregator (RemoteOK, Arbeitnow, Remotive)
│   │   ├── resumeParser.js          # PDF & DOCX Text Extraction and Skill Mapping
│   │   └── careerAdvisorService.js  # 4-Phase Career Roadmap Knowledge Engine
│   ├── scripts/
│   │   ├── check-atlas.js           # Database diagnostic & collection inspection utility
│   │   └── start-local-mongo.js     # Standalone persistent MongoDB 7.0 runner
│   ├── data/db/                     # Persistent WiredTiger MongoDB database files
│   ├── server.js                    # Express app & Socket.IO server initialization
│   ├── test-api.js                  # Automated 18-point end-to-end API verification suite
│   ├── .env.example
│   └── package.json
│
├── README.md                        # Complete Architecture & Setup Guide
└── .gitignore
```

---

## 🚀 9. Installation & Setup Instructions

### Prerequisites
- **Node.js**: v18+ or higher (Tested on Node v25)
- **NPM**: v9+ (On Windows PowerShell, use `npm.cmd`)
- *(Optional)* **MongoDB Compass**: For desktop database inspection

### Step 1: Configure Environment Variables

**Server Configuration (`server/.env`):**
```ini
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/jobmatch_ai
JWT_SECRET=super_secret_jwt_key_jobmatch_ai_2026_dev_secure
CLIENT_URL=http://localhost:5173
COOKIE_SECRET=super_secret_cookie_key_jobmatch_ai_2026
AI_API_KEY=
JOB_API_KEY=
```

**Client Configuration (`client/.env`):**
```ini
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 🏃 10. Running the Application Live

Open two PowerShell windows:

### Terminal 1 — Start the Backend Server (Port 5000)
```powershell
cd d:\cap646\server
npm.cmd run dev
```
*(The server will automatically connect to your local persistent MongoDB on port 27017, auto-seed demo accounts if empty, and start the Express REST API and Socket.IO)*

### Terminal 2 — Start the Frontend UI (Port 5173)
```powershell
cd d:\cap646\client
npm.cmd run dev
```

### Accessing the Platform
Visit **`http://localhost:5173`** in Google Chrome:
- **Candidate Portal**: Click **Demo Candidate** (`candidate@jobmatch.ai` / `password123`) to view AI matching scores, apply for jobs, and generate career roadmaps.
- **Admin Portal**: Click **Demo Admin** (`admin@jobmatch.ai` / `adminpassword123`) to view User Management, Job CRUD, Feed Telemetry, and the **MongoDB Explorer**!

---

## 🔑 11. Demo Credentials for Evaluation

| Role | Email | Password | Pre-configured Profile |
| :--- | :--- | :--- | :--- |
| **Candidate (MCA Fresher)** | `candidate@jobmatch.ai` | `password123` | Rahul Sharma (MCA Graduate, React/Node/MongoDB skills, 3 tracked applications, 2 saved bookmarks) |
| **Candidate (Mid-Level)** | `priya@jobmatch.ai` | `password123` | Priya Patel (B.Tech, Python/Django/PostgreSQL skills, 3 years exp) |
| **Platform Administrator** | `admin@jobmatch.ai` | `adminpassword123` | System Administrator with full access to User Management, Job CRUD, In-App MongoDB Explorer, and Analytics |

> *Tip: The Login Page includes convenient **"One-Click Demo Fill"** buttons to log in instantly without typing!*

---

## 🧪 12. Automated Verification Suite

Run the built-in end-to-end integration test to verify all 18 core API endpoints:
```powershell
cd d:\cap646\server
npm.cmd test
```

**Verification Output:**
```
======================================================
🧪 STARTING AUTOMATED END-TO-END REST API VERIFICATION
======================================================
 ✅ PASS: GET /api/health
 ✅ PASS: POST /api/auth/login (Candidate)
 ✅ PASS: POST /api/auth/login (Admin)
 ✅ PASS: GET /api/auth/me
 ✅ PASS: PUT /api/users/profile
 ✅ PASS: GET /api/jobs (Search React: 12 found)
 ✅ PASS: GET /api/jobs/:id (With AI Match Breakdown)
 ✅ PASS: GET /api/jobs/recommendations (10 recommended)
 ✅ PASS: POST /api/jobs/save/:id
 ✅ PASS: GET /api/jobs/saved
 ✅ PASS: GET /api/applications/stats (Total: 5)
 ✅ PASS: POST /api/career-advisor/generate (4-Phase Roadmap)
 ✅ PASS: RBAC Security: Candidate blocked from /api/admin/* (HTTP 403 Forbidden)
 ✅ PASS: GET /api/admin/dashboard (61 jobs, 3 users)
 ✅ PASS: GET /api/admin/analytics (Skill Market Demand Aggregated)
 ✅ PASS: GET /api/admin/collection-logs
 ✅ PASS: GET /api/admin/database (6 collections, Engine: WiredTiger (Persistent))
 ✅ PASS: GET /api/admin/database/jobs (61 total documents, 5 inspected)

======================================================
🏁 TEST EXECUTION COMPLETE: 18 PASSED, 0 FAILED
======================================================
```

---

## 🛡️ 13. Security Implementation

1. **Authentication**: Signed JSON Web Tokens (JWT) containing user ID, signed with HMAC-SHA256, issued with a 7-day expiration.
2. **Cookie Security**: HTTP-only cookies prevent Cross-Site Scripting (XSS) access to tokens. `sameSite: 'lax'`.
3. **Password Protection**: bcryptjs salt generation (10 rounds) executes before Mongoose persistence; passwords are automatically sanitized (`select: false`).
4. **Credential Masking**: Server logs automatically mask database connection passwords (`maskMongoUri()`).
5. **Rate Limiting**: Authentication endpoints are rate-limited to 25 requests per 15 minutes to eliminate credential stuffing and brute-force attempts.
6. **Role-Based Authorization (RBAC)**: Backend verification checks user role on every protected route. Admin routes enforce `authorize('admin')`.
7. **Input Validation**: Request bodies undergo parameter type and length validation before hitting database models.

---

## 🎓 14. MCA Project Evaluation Checklist

- [x] **Full-Stack MERN Architecture**: Express.js REST API + MongoDB 7.0 + React 18 + Node.js.
- [x] **No Prohibited Technologies**: Zero Python/Flask/Next.js/Supabase. Pure JavaScript MERN implementation.
- [x] **AI Matching Engine**: Mathematical implementation of the 5-factor weighted algorithm ($40\%/20\%/20\%/10\%/10\%$).
- [x] **Real-Time Job Ingestion**: Live feeds from RemoteOK, Arbeitnow, and Remotive with automated skill extraction.
- [x] **Document Extraction**: PDF and DOCX resume text extraction with skill identification and gap analysis.
- [x] **Personalized Recommendations**: Dynamic ranking with curated learning resources.
- [x] **Kanban Application Board**: Interactive status tracking (`Saved` $\to$ `Applied` $\to$ `Assessment` $\to$ `Interview` $\to$ `Offer` $\to$ `Rejected`).
- [x] **MongoDB Explorer & Compass GUI**: Standalone Compass GUI connection + In-app `/admin/database` inspector.
- [x] **Admin Portal**: Complete user management, job postings CRUD, analytics, and collection logs.
- [x] **Real-Time Features**: Socket.IO notification gateway for job postings and status changes.
- [x] **Visual Design System**: Dark/Light mode theme toggle with persistent selection.
- [x] **Database Seeding**: 61+ live technology jobs and 3 demo user accounts across multiple tech stacks.

---

## 📄 License
This project is developed for educational and academic evaluation as part of the MCA Final Year Project Curriculum.
