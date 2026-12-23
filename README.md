<div align="center">

# 🔍 CareerLens

**See how well your CV matches the role**

Upload your CV, paste a job post, and get an explainable match score with evidence from your own CV.

<br>

![SvelteKit](https://img.shields.io/badge/SvelteKit-3-FF3E00?logo=svelte&logoColor=white)
![Svelte](https://img.shields.io/badge/Svelte-5-FF3E00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Drizzle](https://img.shields.io/badge/Drizzle-ORM-C5F74F?logo=drizzle&logoColor=black)
![Bun](https://img.shields.io/badge/Bun-scripts-black?logo=bun&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white)

[Features](#-key-features) • [Screenshots](#-how-it-works) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start)

<br>

<img src="docs/images/home.png" alt="CareerLens home page" width="100%">

</div>

---

## 📋 Table of Contents

- [Introduction](#-introduction)
- [How It Works](#-how-it-works)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Privacy & Security](#-privacy--security)
- [Quick Start](#-quick-start)
- [Commands](#️-commands)
- [Folder Structure](#-folder-structure)
- [Roadmap](#️-roadmap)

---

## 🚀 Introduction

CareerLens compares a CV (PDF) with a job description and shows what matched, what is missing, and the CV line behind each match. It is built for job seekers in Bangladesh.

| | |
|---|---|
| **Input** | CV in PDF (up to 4 MB) + job description |
| **Output** | Match score, evidence, skill gaps, next steps |
| **Languages** | English and Bangla |
| **Best for** | IT and data roles (limited accuracy for other fields) |
| **Core rule** | The score comes from code, not from AI |

> The score shows how well a CV matches one job post. It does not predict hiring.

---

## 🔄 How It Works

```mermaid
flowchart LR
  A[📄 Upload CV] --> B[✏️ Review details] --> C[📋 Paste job post] --> D[📊 Match report]
```

*Screenshots use a fictional demo CV.*

### 1️⃣ Upload your CV
<img src="docs/images/upload.png" alt="Upload CV" width="100%">

### 2️⃣ See what was read
<img src="docs/images/parsed.png" alt="Parse result" width="100%">

### 3️⃣ Check and fix your information
<img src="docs/images/review.png" alt="Review information" width="100%">

### 4️⃣ Add the job description
<img src="docs/images/job.png" alt="Job description" width="100%">

### 5️⃣ Get your match report
<img src="docs/images/result.png" alt="Match report" width="100%">

---

## ✨ Key Features

| | Feature | What it does |
|---|---|---|
| 🎯 | **Explainable score** | Same input gives the same score |
| 🔎 | **Evidence** | Shows the CV line that proves each match |
| 🧩 | **Skill gaps** | Lists job post skills not found in the CV text |
| 🌐 | **Bilingual** | English and Bangla interface |
| 🔑 | **Sign in** | Google or GitHub |
| 🗂️ | **History** | Save and delete reports, delete account |
| 💰 | **Salary panel** | Ready, but no verified salary data is shipped yet |
| 🤖 | **Local AI (optional)** | Reads job post requirements with a local model; off by default |

### 🔐 Sign in
<img src="docs/images/login.png" alt="Login page" width="100%">

### 📱 Mobile friendly
<div align="center"><img src="docs/images/mobile.png" alt="Mobile view" width="320"></div>

---

## 🧱 Tech Stack

| Layer | Tool |
|---|---|
| ⚡ Framework | SvelteKit 3, Svelte 5, TypeScript |
| 🎨 Styling | Tailwind CSS 4, Inter font |
| 🗄️ Database | PostgreSQL (Neon) + Drizzle ORM |
| 🔑 Auth | Better Auth (Google, GitHub) |
| 📄 PDF parsing | unpdf |
| ✅ Validation | Zod |
| 🚦 Rate limit | Upstash Redis (in-memory fallback for development) |
| 🌍 i18n | Paraglide |
| 🧪 Testing | Vitest, Playwright, axe |
| 🧹 Lint / format | Biome |
| ☁️ Deploy | Vercel adapter |

---

## 🏗️ Architecture

```mermaid
flowchart LR
  UI[Browser] --> P["/api/cv/parse"]
  UI --> AN["/api/analyze"]
  UI --> S["/api/analyses"]
  AN --> SC[Scoring code]
  S --> DB[(PostgreSQL)]
```

A guest result stays only in the browser tab. A report is saved when a signed-in user saves it.

---

## 🔒 Privacy & Security

- ✅ Same-origin checks
- ✅ Rate limit and usage quota
- ✅ Content Security Policy enforced in production
- ✅ Each user can see only their own reports (smoke test included)
- ✅ Error logs do not include CV text

---

## ⚡ Quick Start

**Requirements:** [Bun](https://bun.sh), Node.js 22+, a PostgreSQL database on Neon.

```bash
git clone https://github.com/naeemislamofficiall-dev/CareerLens.git
cd CareerLens
bun install
cp .env.example .env   # fill in the values
bun run db:push
bun run dev
```

Open http://localhost:5173

<details>
<summary><b>🔧 Environment variables</b></summary>

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Database connection |
| `GUEST_COOKIE_SECRET` | Signs the guest cookie (32+ characters) |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | Auth settings |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | GitHub sign-in |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limit store |
| `AI_ENABLED`, `AI_BASE_URL`, `AI_MODEL` | Optional local model |

</details>

---

## 🛠️ Commands

| Command | Purpose |
|---|---|
| `bun run dev` | Development server |
| `bun run build` | Production build |
| `bun run check` | Svelte and type check |
| `bun run lint` | Biome lint |
| `bun run test:unit -- --run` | Unit tests |
| `bun run test:e2e` | End-to-end and accessibility tests |
| `bun run smoke:security` | Security smoke test |

---

## 📁 Folder Structure

```
src/
├── routes/          pages and API endpoints
├── lib/analyze/     analysis UI
├── lib/landing/     landing page
├── lib/server/      parsing, scoring, auth, database, guards
└── lib/schemas/     Zod schemas
messages/            en.json, bn.json
data/                salary and taxonomy data
docs/                project status, decisions, images
```

---

## 🗺️ Roadmap

- [ ] Verified salary data
- [ ] Parsing and scoring evaluation on real, consented CVs
- [ ] Error tracking and load testing
- [ ] Legal review of privacy policy and terms

---

<div align="center">

Built by [naeemislamofficiall-dev](https://github.com/naeemislamofficiall-dev)

[⬆ Back to Top](#-careerlens)

</div>