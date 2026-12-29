
<h1 align="center">🛡️ AegisScan</h1>

<h3 align="center">
  AI-Powered Static Application Security Testing Platform
</h3>

<p align="center">
  <strong>🔍 Detect Vulnerabilities | 🤖 Analyze Risks | 🔐 Generate Secure Fixes</strong>
</p>

<p align="center">
  <a href="https://aegis-scan-app.netlify.app/">
    <img src="https://img.shields.io/badge/🚀_LIVE_DEMO-Visit_Application-00C853?style=for-the-badge" />
  </a>
  <a href="https://github.com/Sushantt8340/assignment">
    <img src="https://img.shields.io/badge/GitHub-Source_Code-181717?style=for-the-badge&logo=github" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-Framework-000000?style=flat-square&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=flat-square&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-Build_Tool-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Gemini-AI-8E75B2?style=flat-square&logo=googlegemini&logoColor=white" />
  <img src="https://img.shields.io/badge/Semgrep-SAST-00A67D?style=flat-square" />
</p>

---

## 📌 Overview

**AegisScan** is an AI-powered Static Application Security Testing (SAST) platform designed to help developers identify, analyze, and understand security vulnerabilities in Node.js applications.

The platform allows developers to upload ZIP archives of their source code, automatically scan them using Semgrep, review security findings, and leverage AI-powered analysis to understand potential risks and generate secure code-fix suggestions.

Instead of simply reporting vulnerabilities, AegisScan helps developers understand:

- 🔍 What went wrong?
- ⚠️ Why is the code vulnerable?
- 🎯 How could an attacker exploit it?
- 📊 What is the potential security impact?
- 🛠️ How can the vulnerability be fixed?

AegisScan combines traditional static code analysis with AI-assisted remediation to make application security more understandable and actionable.

---

## 🌐 Live Application

<p align="center">
  <a href="https://aegis-scan-app.netlify.app/">
    <img src="https://img.shields.io/badge/🚀_Explore_AegisScan-Live_Demo-00C853?style=for-the-badge" />
  </a>
</p>

🔗 **Live URL:** https://aegis-scan-app.netlify.app/

💻 **GitHub Repository:** https://github.com/Sushantt8340/assignment

---

## ✨ Key Features

### 🔍 1. Automated Security Scanning

- Upload Node.js project ZIP archives.
- Automatically scan source code using Semgrep.
- Uses `p/javascript` and `p/nodejs` security rulesets.
- Detects potential security vulnerabilities.
- Processes scans asynchronously.

### 📁 2. Project & Scan Management

- Create and manage security projects.
- Maintain scan history for individual projects.
- Track scan statuses: Pending, Running, Completed, and Failed.
- View recent scans and dashboard statistics.

### ⚠️ 3. Vulnerability Analysis

- View detected security findings.
- Categorize findings by severity:
  - 🔴 Error
  - 🟡 Warning
  - 🔵 Info
- Filter findings by severity, status, and file.
- Track findings as Open, Resolved, or Ignored.
- View affected file paths, line numbers, descriptions, and code snippets.

### 🤖 4. AI-Powered Vulnerability Explanation

Integrated with Google Gemini and OpenRouter.

AI analyzes detected findings and provides:

- Detailed vulnerability explanations.
- Reasons why the code is dangerous.
- Possible exploit scenarios.
- Potential security impact.

### 🛠️ 5. AI-Powered Code Fix Suggestions

- Generate suggested secure code fixes.
- View original and suggested code side by side.
- Understand the rationale behind each fix.
- Review changes before applying them.

> 💡 AI-generated fixes are suggestions and are not automatically applied to the uploaded source code.

### 🔐 6. Security & Reliability

- Secret redaction before sending code context to AI providers.
- Zod-based request and AI response validation.
- Parameterized SQL queries.
- AI response caching in PostgreSQL.
- Retry handling for temporary AI provider failures.
- Uploaded source archives are deleted after scanning.

---

## 🛠️ Tech Stack & Tools

### 🎨 Frontend Development

<p>
  <img src="https://skillicons.dev/icons?i=react,js,html,css,vite" />
</p>

| Technology | Purpose |
|---|---|
| React.js 19 | Component-based UI |
| JavaScript ES6+ | Application logic |
| HTML5 | Page structure |
| CSS3 | Styling and responsive UI |
| Vite 6 | Frontend build tool |
| React Router DOM 7 | Client-side routing |

### ⚙️ Backend Development

<p>
  <img src="https://skillicons.dev/icons?i=nodejs,express" />
</p>

| Technology | Purpose |
|---|---|
| Node.js | Server-side JavaScript runtime |
| Express.js 4 | REST API development |
| Multer | File upload handling |
| Adm-Zip | ZIP archive processing |
| Zod | Request and response validation |

### 🗄️ Database

<p>
  <img src="https://skillicons.dev/icons?i=postgres" />
</p>

| Technology | Purpose |
|---|---|
| PostgreSQL | Relational database |
| pg | PostgreSQL Node.js driver |
| SQL | Database queries and operations |

### 🤖 AI & Application Security

<p>
  <img src="https://skillicons.dev/icons?i=google" />
  <img src="https://img.shields.io/badge/Gemini-AI_Integration-8E75B2?style=for-the-badge&logo=googlegemini" />
  <img src="https://img.shields.io/badge/OpenRouter-AI_Provider-6366F1?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Semgrep-SAST_Scanner-00A67D?style=for-the-badge" />
</p>

- Google Gemini API
- OpenRouter API
- Semgrep CLI
- JavaScript & Node.js security rulesets
- AI-based vulnerability analysis
- Secret redaction

### 🔧 Development & Version Control

<p>
  <img src="https://skillicons.dev/icons?i=git,github,vscode,postman" />
</p>

### ☁️ Deployment & Hosting

<p>
  <img src="https://skillicons.dev/icons?i=netlify,render" />
</p>

- Netlify – Frontend hosting
- Render – Backend hosting and PostgreSQL deployment

---

## 🏗️ System Architecture

AegisScan follows a frontend-backend architecture with an asynchronous scanning workflow.

```text
                 👨‍💻 DEVELOPER
                       |
                       v
             +--------------------+
             |   React Frontend   |
             |    React + Vite    |
             +--------------------+
                       |
                       | REST API
                       v
             +--------------------+
             |   Express Backend  |
             | API & Validation   |
             +--------------------+
                       |
              +--------+--------+
              |                 |
              v                 v
       +-------------+   +-------------+
       | PostgreSQL  |   | ZIP Upload  |
       |  Database   |   | Processing  |
       +-------------+   +-------------+
                                |
                                v
                       +----------------+
                       | Async Worker   |
                       | setImmediate   |
                       +----------------+
                                |
                                v
                       +----------------+
                       |    Semgrep     |
                       | Security Scan  |
                       +----------------+
                                |
                                v
                       +----------------+
                       | Scan Findings  |
                       | & Code Context |
                       +----------------+
                                |
                                v
                       +----------------+
                       | Secret         |
                       | Redaction      |
                       +----------------+
                                |
                                v
                       +----------------+
                       | Gemini /       |
                       | OpenRouter AI  |
                       +----------------+
                                |
                                v
                       +----------------+
                       | Zod Validation |
                       +----------------+
                                |
                                v
                       +----------------+
                       | PostgreSQL     |
                       | AI Cache       |
                       +----------------+
                                |
                                v
                       +----------------+
                       | React Dashboard|
                       | Findings & Diff|
                       +----------------+
```

### 🔄 Application Workflow

**1️⃣ Project Creation**

The developer creates a project through the React dashboard. Project details are stored in PostgreSQL.

**2️⃣ Source Code Upload**

The developer uploads a ZIP archive containing the Node.js project. The backend receives the file through Multer and processes the archive.

**3️⃣ Asynchronous Scan Execution**

The backend creates a scan record and queues the scanning task using Node.js `setImmediate`.

The API responds with `202 Accepted`, allowing the frontend to continue working without waiting for the complete scan.

**4️⃣ Static Code Analysis**

Semgrep analyzes the extracted source code using JavaScript and Node.js security rulesets.

**5️⃣ Finding Storage**

Detected vulnerabilities are processed and stored in PostgreSQL with information such as severity, rule ID, file path, line number, description, and code snippet.

**6️⃣ AI-Based Analysis**

When requested, the backend redacts sensitive information and sends the sanitized finding context to the configured AI provider.

**7️⃣ AI Response Validation**

AI responses are parsed and validated using Zod schemas to ensure the expected structured output.

**8️⃣ Caching & Display**

Validated AI insights are stored in PostgreSQL. Cached results can be reused instead of making repeated AI API calls.

The frontend displays explanations and suggested fixes through the findings interface.

---

## 🗃️ Database Design

AegisScan uses PostgreSQL with parameterized SQL queries instead of an ORM.

### 📊 Primary Database Tables

| Table | Description |
|---|---|
| `projects` | Stores project information |
| `scans` | Stores scan history and execution status |
| `findings` | Stores detected security vulnerabilities |
| `ai_insights` | Stores AI explanations and suggested fixes |

### 🔗 Database Relationships

```text
Projects
   |
   | One-to-Many
   v
 Scans
   |
   | One-to-Many
   v
 Findings
   |
   | One-to-One
   v
 AI Insights
```

### Database Optimization

- Parameterized SQL queries.
- Indexes for project and scan history.
- Indexes for finding severity and status.
- Unique constraint on `finding_id` in AI insights.
- Cached AI responses to reduce repeated API calls.

---

## 🧠 AI Integration & Security

AI integration is one of the important components of AegisScan.

The application supports:

- Google Gemini
- OpenRouter

AI requests are configured through environment variables.

### 🔍 Vulnerability Explanation

The explanation pipeline generates structured information:

- `explanation`
- `why_dangerous`
- `exploit_scenario`
- `impact`

### 🛠️ Code Fix Generation

The fix pipeline generates:

- `fixed_code`
- `fix_rationale`

It also retains the original code context for comparison.

### 🔐 Secret Redaction

Before sending vulnerability context to an AI provider, AegisScan applies secret-redaction patterns to help prevent sensitive information from being exposed.

The redaction logic covers:

- Private key blocks
- JWT tokens
- Bearer tokens
- API keys
- GitHub tokens
- Slack tokens
- AWS access keys
- Passwords and other sensitive key-value assignments

### ⚙️ AI Reliability

- Configurable AI provider and model.
- 20-second request timeout.
- Retry handling for temporary failures.
- Zod validation of structured AI responses.
- PostgreSQL-based result caching.
- Graceful handling of unavailable AI services.

📄 **More Details:** `AI_DESIGN.md`

---

## 🔌 REST API Documentation

**Base URL:**

```text
/api
```

### 📊 Dashboard APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/stats` | Dashboard statistics |

### 📁 Project APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects` | Get all projects |
| POST | `/projects` | Create a project |
| GET | `/projects/:id` | Get project details and scan history |

### 🔍 Scan APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/projects/:id/scans` | Upload ZIP and start scan |
| GET | `/scans/:id` | Get scan status and metadata |
| GET | `/scans/:id/findings` | Get scan findings |

### ⚠️ Finding APIs

| Method | Endpoint | Description |
|---|---|---|
| PATCH | `/findings/:id` | Update finding status |
| GET | `/findings/:id/ai` | Get cached AI insights |
| POST | `/findings/:id/ai/explain` | Generate AI explanation |
| POST | `/findings/:id/ai/fix` | Generate AI fix suggestion |

---

## 📂 Project Structure

```text
assignment/
│
├── backend/
│   ├── src/
│   │   ├── index.js
│   │   ├── routes/
│   │   └── services/
│   │       ├── ai.js
│   │       └── redact.js
│   │
│   ├── sql/
│   │   └── schema.sql
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   └── ...
│   │
│   ├── .env.example
│   └── package.json
│
├── sample-vulnerable-app/
│
├── AI_DESIGN.md
├── render.yaml
└── README.md
```

---

## ⚙️ Installation & Setup

### 📋 Prerequisites

Make sure you have installed:

- Node.js 20+
- npm
- PostgreSQL 14+
- Semgrep CLI
- Git

### 1️⃣ Clone Repository

```bash
git clone https://github.com/Sushantt8340/assignment.git

cd assignment
```

### 2️⃣ Install Semgrep

```bash
pip install semgrep
```

Verify installation:

```bash
semgrep --version
```

### 3️⃣ Configure PostgreSQL

Create the database:

```bash
createdb code_sentinel
```

Apply the database schema:

```bash
psql -d code_sentinel -f backend/sql/schema.sql
```

### 4️⃣ Configure Backend

```bash
cd backend

npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Configure environment variables:

```env
PORT=4000
FRONTEND_ORIGIN=http://localhost:5173

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/code_sentinel

SEMGREP_PATH=

AI_PROVIDER=gemini
AI_API_KEY=your_ai_api_key
AI_MODEL=your_model_id
```

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:4000
```

### 5️⃣ Configure Frontend

Open a new terminal:

```bash
cd frontend

npm install
```

Create environment file:

```bash
cp .env.example .env
```

Configure API URL:

```env
VITE_API_BASE_URL=http://localhost:4000
```

Start frontend:

```bash
npm run dev
```

Open your browser:

```text
http://localhost:5173
```

---

## ☁️ Deployment

The application uses separate frontend and backend deployment configurations.

### 🌐 Deployment Platforms

| Component | Platform |
|---|---|
| Frontend | Netlify |
| Backend | Render |
| Database | Render PostgreSQL |

### Production Environment Variables

```env
PORT=3000

FRONTEND_ORIGIN=https://aegis-scan-app.netlify.app

DATABASE_URL=your_postgresql_connection_string

AI_PROVIDER=gemini
AI_API_KEY=your_api_key
AI_MODEL=your_model_id
```

The repository includes a `render.yaml` configuration for backend and database deployment.

The frontend should use the deployed backend URL through `VITE_API_BASE_URL`.

> 🔒 Never commit actual API keys, database credentials, or `.env` files to GitHub.

---

## 🔒 Security Considerations

Security is a core consideration in AegisScan.

- Parameterized SQL queries help prevent SQL injection.
- Zod validates incoming requests and AI-generated responses.
- Secret redaction reduces exposure of sensitive code context to AI providers.
- Uploaded source archives are deleted after scanning.
- AI-generated fixes remain read-only until reviewed by a developer.
- API keys are managed through environment variables.

**Important:** AegisScan is a development security-assistance tool, not a replacement for a complete security audit or penetration test.

The current asynchronous worker uses in-process execution. A durable external job queue would be a future improvement for production-scale workloads.

---

## 🚀 Future Improvements

- 🌍 Support for additional programming languages.
- ⚡ Persistent background job processing.
- 📡 Scan progress tracking and real-time updates.
- 📄 Exportable security audit reports.
- 🔎 Advanced vulnerability filtering.
- 🔄 CI/CD pipeline integration.
- 📈 Historical vulnerability trends.
- 🛡️ Automated security testing workflows.
- 🤖 More AI providers and configurable remediation models.

---

## 🎯 Project Objective

The primary objective of AegisScan is to bridge the gap between vulnerability detection and vulnerability understanding.

By combining static code analysis with AI-assisted explanations and remediation suggestions, the platform helps developers identify security weaknesses, understand their implications, and make more informed decisions when improving code security.



---

<p align="center">
  <strong>💙 Built with React, Node.js, PostgreSQL & AI</strong>
</p>

<p align="center">
  ⭐ If you find this project interesting, consider starring the repository!
</p>
