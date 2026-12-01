# 🛡️ KAVACH: Knowledge-Augmented Visual and Analytics Crime Hub

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite)](https://www.sqlite.org/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?style=for-the-badge&logo=leaflet)](https://leafletjs.com/)

**KAVACH** is an enterprise-grade Decision Support System (DSS) and Crime Analytics Command Platform engineered specifically for state police departments and law enforcement agencies (contextualized for the Karnataka Police and Bengaluru urban jurisdiction). 

By bridging relational police databases (FIR records, arrest records, chargesheets) with conversational intelligence, spatial GIS mapping, interactive money laundering tracking, and graph-theoretic criminal syndicate analysis, KAVACH empowers investigating officers, crime analysts, and departmental leadership to uncover patterns, anticipate offenses, and expedite investigations.

---

## 📑 Table of Contents

- [System Architecture](#-system-architecture)
- [Key Features & Capabilities](#-key-features--capabilities)
  - [1. Role-Based Access Control (RBAC) & PII Protection](#1-role-based-access-control-rbac--pii-protection)
  - [2. Conversational Crime Intel Chat (Bilingual STT/TTS)](#2-conversational-crime-intel-chat-bilingual-stttts)
  - [3. Entity Network Graph Workspace](#3-entity-network-graph-workspace)
  - [4. Spatial GIS Mapping & Threat Prediction](#4-spatial-gis-mapping--threat-prediction)
  - [5. Interactive Financial Forensics (Money Trail)](#5-interactive-financial-forensics-money-trail)
  - [6. Criminological Decision Support & XAI](#6-criminological-decision-support--xai)
  - [7. Official Case Dossier PDF Export](#7-official-case-dossier-pdf-export)
- [Pre-Seeded Tactical Crime Scenarios](#-pre-seeded-tactical-crime-scenarios)
- [Relational Database Schema](#-relational-database-schema)
- [Tech Stack](#-tech-stack)
- [Getting Started & Installation](#-getting-started--installation)
  - [Prerequisites](#prerequisites)
  - [Backend Setup (FastAPI)](#backend-setup-fastapi)
  - [Frontend Setup (Next.js)](#frontend-setup-nextjs)
- [Pre-Configured Test Credentials](#-pre-configured-test-credentials)
- [API Documentation](#-api-documentation)
- [Cloud Deployment (Zoho Catalyst)](#-cloud-deployment-zoho-catalyst)

---

## 🏛️ System Architecture

KAVACH is constructed on a decoupled, resilient two-tier architecture designed for continuous operation in both high-connectivity command centers and field environments with intermittent connectivity:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        KAVACH COMMAND CENTER                           │
│                                                                        │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │                 Next.js 16 + React 19 Frontend                 │   │
│   │                                                                │   │
│   │  ┌──────────────┐  ┌─────────────────────────┐  ┌───────────┐  │   │
│   │  │  Left Panel  │  │      Center Panel       │  │Right Panel│  │   │
│   │  │  - Chat (AI) │  │  - Physics Network Graph│  │ - RAT XAI │  │   │
│   │  │  - STT / TTS │  │  - Spatial GIS (Leaflet)│  │ - FIR View│  │   │
│   │  │  - PDF Export│  │  - Money Trail Forensics│  │ - Stats   │  │   │
│   │  └──────┬───────┘  └────────────┬────────────┘  └─────┬─────┘  │   │
│   │         │                       │                     │        │   │
│   │         └───────────────────────┼─────────────────────┘        │   │
│   │                                 │                              │   │
│   │                 Zustand 5 Reactive State Store                 │   │
│   │           (Dual Mode: Live API / Local Rule-Based Fallback)     │   │
│   └─────────────────────────────────┬──────────────────────────────┘   │
└─────────────────────────────────────┼──────────────────────────────────┘
                                      │ HTTP / REST
                                      ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       FastAPI Python 3.11 Backend                      │
│                                                                        │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │  Endpoints:                                                    │   │
│   │  • POST /api/auth/login  (Clearance Verification)              │   │
│   │  • GET  /api/cases       (Relational FIR Data Engine)          │   │
│   │  • POST /api/chat        (Regex/keyword retrieval; no LLM)     │   │
│   └────────────────────────────────┬───────────────────────────────┘   │
│                                    │ SQLAlchemy 2.0 ORM                │
│                                    ▼                                   │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │  SQLite Relational Database (`kavach.db`)                      │   │
│   │  • CaseMaster               • ComplainantDetails               │   │
│   │  • Accused / Suspects       • Victims                          │   │
│   │  • ArrestSurrender          • ChargesheetDetails               │   │
│   └────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## ⚡ Key Features & Capabilities

### 1. Role-Based Access Control (RBAC) & PII Protection
- **4 Clearance Tiers:** 
  - `Investigator`: Full case intelligence and suspect dossiers.
  - `Analyst`: Advanced trends and analytics with automated privacy redactions.
  - `Supervisor`: Multi-jurisdictional oversight and officer accountability logs.
  - `Policymaker`: High-level aggregated statistics and strategic crime heatmaps.
- **Server-side role enforcement + signed token:** `POST /api/auth/login` issues a **signed HS256 token** (JWT-compatible, `KAVACH_SECRET_KEY`, expiry `KAVACH_TOKEN_TTL_SECONDS`, no third-party JWT lib). `GET /api/cases` and `POST /api/chat` require `Authorization: Bearer <token>` and check the role **in a FastAPI dependency** (`Depends(require_role(...))`); the role is read from the verified token, not from client state. `401` for missing/invalid/expired token, `403` for insufficient role. The frontend no longer exposes `setRole`; `role` is informational for rendering only.
- **Automated PII Obfuscation (server-side + client defense-in-depth):** for `Analyst`, PII is masked **server-side** in `/api/cases` and `/api/chat` responses: `/api/cases` recursively applies `mask_pii_obj`; `/api/chat` applies `mask_pii_text` + `mask_known_names`. `PhoneNo` → `+91 98*** *****`, standalone 11-digit account numbers → `2019****493`, person-name fields → `R****h K***r`, and known/collected names scrubbed inside `BriefFacts`/`ModusOperandi`/chat text. Example: phone `+91 98452 10924` → `+91 98*** *****`. The browser re-applies `maskPII` for Analyst and masks across UI components, TTS readouts, and generated PDF reports. Other roles receive unmasked data. (The client `maskPII` alone only matched `+91 XX XXX XXXXX`, 11-digit, and a hardcoded 10-name list, and could not mask shipped `+91 9XXXXXXXXX`; server masking closes that gap.)
- **Fail-Safe Offline Auth:** when the backend is unreachable, login falls back to a local `fallbackUsers` table and `GET /api/cases`/`POST /api/chat` fall back to local rule-based data; **offline there is no server to enforce roles or masking server-side** (client `maskPII` still applies; no signed token is issued).

### 2. Conversational Crime Intel Chat (Bilingual STT/TTS)
- **Natural-Language Retrieval (NOT natural-language-to-SQL; no LLM):** `POST /api/chat` lowercases the query and applies regexes — `\b\d{10,18}\b` (18-digit CrimeNo `LIKE %...%`) and `\b(?:case|fir|master|id|pratishtha|record)\s*(?:no|num|id)?\.?\s*:?\s*#?\s*(\d{1,15})\b` (case-ID length-capped to 15 digits) — plus in-Python substring matching on accused/victim names (`len>3`), station names, `CrimeMajorHead`/`CrimeMinorHead`, and `BriefFacts`; then returns **one** fixed-format record. Query by FIR number, sequential Case ID, 18-digit Crime Number, suspect name, victim name, or station jurisdiction (e.g., *"explain case no 1"*, *"show cases involving Vikram Hegde"*). No SQL is generated from the query; SQLAlchemy uses bound parameters. 
  - **Offline fallback:** if `POST /api/chat` fails, `queryOfflineFallback()` in `src/data/offlineFallback.ts` runs **client-side**; it is **not an LLM** and not a database router — it applies the same regexes + keyword checks over in-browser cases and returns **hardcoded** responses. Nothing here calls a model.
- **Multilingual Support:** Seamless switching between **English (EN)** and **Kannada (KN)** with native localization of case briefs and intelligence dossiers.
- **Web Speech Integration:**
  - **Speech-to-Text (STT):** Microphone input enables hands-free voice querying for field investigators.
  - **Text-to-Speech (TTS):** Audio narration reads case findings aloud with clearance-aware PII scrubbing.
- **Clickable Citations:** AI responses generate interactive FIR badges (e.g., `[FIR: 104430006202600001]`). Clicking a badge instantly synchronizes the Entity Network Graph, GIS Map, and Right Panel dossier to that specific case.

### 3. Entity Network Graph Workspace
- **Custom Physics Engine:** Node-link canvas powered by Verlet integration simulating Coulomb-like electrostatic repulsion, Hooke's law spring link forces, and velocity damping.
- **Entity Types Visualized:**
  - 📂 **FIR / Cases:** Blue central nodes.
  - 👤 **Suspects / Accused:** Red/rose nodes with dedicated badges for `Kingpin` and `Mule`.
  - 💳 **Bank Accounts:** Amber financial nodes.
  - 🚗 **Vehicles:** Purple mobility assets.
  - 🛡️ **Victims:** Emerald complainant nodes.
- **Tactical Controls:**
  - **Focus Mode:** Clicking any entity isolates that node and its 1-hop direct neighbors, dimming non-relevant network noise.
  - **Real-Time Entity Search:** Instant substring filtering across suspects, vehicles, accounts, and FIR numbers.
  - **Dynamic Link Spacing:** Adjustable slider scaling repulsion force and network spread.

### 4. Spatial GIS Mapping & Threat Prediction
- **Interactive Mapping:** Powered by [Leaflet](https://leafletjs.com/) with CartoDB Positron vector tiles centered over Bengaluru Metropolitan Police zones.
- **Crime Hotspot Polygons:** Dynamic threat perimeter circles indicating geographic density and risk areas.
- **XSS-safe Leaflet popups:** every data-derived value in popup HTML is HTML-escaped (`& < > " '`, `escapeHtml` in `src/components/SpatialMap.tsx`); PII-masked for `Analyst`.
- **Multi-Dimensional Geospatial Filters:**
  - Crime Category / Major Head
  - Severity level (`Heinous` vs. `Non-Heinous`)
  - Temporal filtering: `Day` (06:00 - 18:00) vs. `Night` (18:00 - 06:00) windowing.
- **Bidirectional Synchronization:** Clicking map markers activates the corresponding FIR profile across all panels.

### 5. Interactive Financial Forensics (Money Trail)
- **Transaction Flow Tracing:** Chronological horizontal flow detailing money movement across layered accounts.
- **Multi-Hop Layering:** Traces funds from the initial victim source through Mule Layer 1, corporate shell nodes (Layer 2 & 3), layering accounts (Layer 4), to offshore destination endpoints (e.g., Seychelles bank nodes).
- **Smooth Drag-to-Scroll:** High-performance horizontal panning interface with account inspection and balance auditing.

### 6. Criminological Decision Support & XAI
- **Routine Activity Theory (RAT) Scoring:** Evaluates every suspect across foundational criminology parameters:
  - $\text{Motivated Offender Score}$ ($0 - 100$)
  - $\text{Target Suitability Score}$ ($0 - 100$)
  - $\text{Absence of Capable Guardian Score}$ ($0 - 100$)
  - $\text{Aggregated Overall Risk Index}$ ($0 - 100$)
- **Socio-Demographic & Environmental Stressors:** Measures age, economic stress indices, urbanization density, and prior criminal history counts.
- **Explainable AI (XAI) Inference Trail:** Transparent, step-by-step audit rationale explaining why a suspect was flagged as high-risk or classified as an organized syndicate kingpin.
- **Dynamic Crime Statistics:** Visual Recharts breakdown of crime categories across the loaded precinct dataset.

### 7. Official Case Dossier PDF Export
- Generates professional, timestamped law enforcement intelligence dossiers using `jspdf`.
- Formats executive briefing data, classification clearance headers, active scenario context, chat audit logs, and automatic PII redaction for dissemination to prosecutors and field units.

---

## 🎯 Pre-Seeded Tactical Crime Scenarios

KAVACH includes three curated scenarios modeling complex real-world organized crime patterns:

| Scenario | Title | Primary Jurisdiction | Modus Operandi & Pattern |
|:---|:---|:---|:---|
| **Scenario 1** | **Organized ATM Fraud Syndicate** | Koramangala Police Station | Magnetic strip skimming, PIN micro-cameras, cloned debit cards, late-night mule cash withdrawals orchestrated by Kingpin Vikram Hegde and Mule Rajesh Kumar. |
| **Scenario 2** | **Cross-Border Cyber Shell Money Trail** | Indiranagar Police Station | Multi-hop corporate shell account layering, crypto off-ramps, and fund dispersion across offshore shell corporations in the Seychelles. |
| **Scenario 3** | **Repeat Housebreaking Syndicate** | Jayanagar Police Station | Night residential burglaries (NBH), targeting vacant houses on weekends, modus operandi matching severed utility lines and iron crowbar forced entry. |

---

## 🗄️ Relational Database Schema

The SQLite backend database (`backend/kavach.db`) conforms to the official Karnataka State Police FIR specification.

**Case counts differ by mode; don't hardcode a number.** The shipped `backend/kavach.db` contains **50 `CaseMaster` rows**. If the table is empty, auto-seed in `backend/main.py` `seed_database()` inserts synthetic cases instead; `backend/import_all_sheets.py` builds a separate **50**-case DB from `dataset/police_synthetic_data.xlsx`. The browser fallback `MOCK_FIR_DATABASE` (`src/data/crimeDatabase.ts`) builds **58** cases (13 hand-crafted + 45 generated, `Math.random()` coordinates regenerated per load). UI/doc strings read `cases.length`; the offline `queryOfflineFallback` reads `cases.length`.

```mermaid
erDiagram
    CaseMaster ||--o{ ComplainantDetails : "has"
    CaseMaster ||--o{ Victim : "involves"
    CaseMaster ||--o{ Accused : "charges"
    CaseMaster ||--o{ ArrestSurrender : "logs"
    CaseMaster ||--o| ChargesheetDetails : "concludes"
    Unit ||--o{ CaseMaster : "registers"
    Unit ||--o{ ArrestSurrender : "executes"
    Employee ||--o{ ArrestSurrender : "investigates"
    Employee ||--o{ ChargesheetDetails : "files"

    CaseMaster {
        int CaseMasterID PK
        string CrimeNo UK "18-digit unique ID"
        string CaseNo "Local Station FIR No"
        datetime CrimeRegisteredDate
        datetime IncidentFromDate
        float latitude
        float longitude
        string PoliceStation
        string CrimeCategory
        string GravityOffence "Heinous/Non-Heinous"
        string CrimeMajorHead
        string CrimeMinorHead
        text BriefFacts
        text BriefFactsKannada
        string CaseStatus
    }

    Accused {
        int AccusedMasterID PK
        int CaseMasterID FK
        string AccusedName
        int AgeYear
        string Gender
        string PhoneNo
        int RiskScoreOverall
        int MotivatedOffender
        int TargetSuitability
        int AbsenceOfGuardian
        int SocioEconomicIndex
        int UrbanizationDensity
        int CriminalHistoryCount
        boolean IsMule
        boolean IsKingpin
        text ModusOperandi
    }

    ComplainantDetails {
        int ComplainantID PK
        int CaseMasterID FK
        string ComplainantName
        int AgeYear
        string Occupation
        string Gender
    }

    Victim {
        int VictimID PK
        int CaseMasterID FK
        string VictimName
        int AgeYear
        string Gender
        string VictimPolice
    }

    ArrestSurrender {
        int ArrestSurrenderID PK
        int CaseMasterID FK
        datetime ArrestSurrenderDate
        int PoliceStationID FK
        int IOID FK
        int ArrestSurrenderTypeID
        boolean IsAccused
    }

    ChargesheetDetails {
        int CSID PK
        int CaseMasterID FK
        datetime csdate
        string cstype
        string IO
    }
```

---

## 💻 Tech Stack

### Frontend Application
- **Framework:** Next.js 16.2.11 (React 19.2, App Router architecture)
- **Styling:** Tailwind CSS v4, custom cyber-command grid styling
- **State Management:** Zustand 5.0.14
- **Mapping & GIS:** Leaflet 1.9.4 & @types/leaflet
- **Visualizations:** HTML5 Canvas, SVG, Recharts 3.10.0, Framer Motion 12.42.2
- **Document Generation:** jsPDF 4.2.1 & html2canvas 1.4.1
- **Icons:** Lucide React 1.26.0
- **Audio & Speech:** Native Web Speech API (STT & TTS)

### Backend REST API
- **Framework:** FastAPI 0.111+ (Python 3.11)
- **ASGI Server:** Uvicorn 0.30+
- **Database Engine:** SQLite 3 (`kavach.db`) with dynamic `/tmp` replication
- **ORM:** SQLAlchemy 2.0+
- **Data Validation:** Pydantic v2.9+

---

## 🚀 Getting Started & Installation

### Prerequisites
- **Node.js:** v18.18 or higher (`node -v`)
- **Python:** v3.10 or higher (`python --version`)
- **Git**

### Backend Setup (FastAPI)

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate a Python virtual environment:
   ```bash
   # Windows (PowerShell)
   python -m venv venv
   .\venv\Scripts\Activate.ps1

   # Linux / macOS
   python3 -m venv venv
   source venv/bin/activate
   ```

3. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the FastAPI development server:
   ```bash
   python main.py
   ```
   The backend server will run on `http://127.0.0.1:8000`. You can inspect interactive Swagger API documentation at `http://127.0.0.1:8000/docs`.

### Frontend Setup (Next.js)

1. Open a new terminal in the project root directory:
   ```bash
   cd e:\Projects\Datathon
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Launch the Next.js development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## 🔐 Pre-Configured Test Credentials

Use any of the pre-seeded law enforcement clearance credentials below on the Command Access Login Portal:

| Badge ID | Officer Name | Clearance Role | Passkey | Scope of Permissions |
|:---|:---|:---|:---|:---|
| `KGID-1001` | Ramesh Swamy | **Investigator** | `investigator` | Unrestricted case details, unmasked PII, suspect criminal history, syndicate links |
| `KGID-1002` | Sneha Patil | **Analyst** | `analyst` | Automated PII masking across accounts/phones, statistical analysis, crime hot zones |
| `KGID-1003` | ACP Manjunath | **Supervisor** | `supervisor` | Inter-station tracking, Investigating Officer (IO) arrest logs, chargesheet audits |
| `KGID-1004` | DG Commissioner | **Policymaker** | `policymaker` | Macro crime trends, precinct resource allocation metrics, policy reporting |

> 💡 *Tip:* The login portal includes a quick-fill role selector button for one-click testing.

---

## 📡 API Documentation

| Method | Endpoint | Description |
|:---|:---|:---|
| `POST` | `/api/auth/login` | Validates badge ID, clearance role, and passkey; returns `{name, badgeId, role, access_token, token_type}` — a **signed HS256 token**. |
| `GET` | `/api/cases` | **Requires `Authorization: Bearer <token>`.** Returns relational FIR cases incl. accused, victims, complainants, arrest records; **PII-masked for `Analyst`.** Auto-seeds if empty. |
| `POST` | `/api/chat` | **Requires `Authorization: Bearer <token>`.** Regex/keyword (non-LLM) bilingual query → one fixed-format FIR + `[FIR]` citation; **PII-masked for `Analyst`.** |
| `GET` | `/docs` | Interactive Swagger UI API explorer. |
| `GET` | `/redoc` | Interactive ReDoc documentation. |

---

## ☁️ Cloud Deployment (Zoho Catalyst)

The repository includes ready-to-deploy configuration files for the **Zoho Catalyst AppSail** serverless environment:
- `catalyst.json` & `.catalystrc`: Deployment configuration and project metadata.
- `backend/app-config.json`: Python 3.11 runtime configuration, vendor library packaging, and memory allocation.
- `backend/database.py`: Automatically detects the `X_ZOHO_CATALYST_LISTEN_PORT` environment variable and replicates `kavach.db` into `/tmp/kavach.db` to ensure full read/write capability on serverless container storage.
- `src/app/store/useCrimeStore.ts`: Dynamic API URL routing via `getApiBaseUrl()` automatically switching between `http://localhost:8000` (local development) and the production Catalyst AppSail gateway URL.

---

## 👥 Contributors & Acknowledgements

Developed as part of the **Datathon Crime Analytics Innovation Initiative** for modernizing police intelligence and decision support systems.

Special thanks to the open-source communities powering [Next.js](https://nextjs.org), [FastAPI](https://fastapi.tiangolo.com), [Leaflet](https://leafletjs.com), and [Tailwind CSS](https://tailwindcss.com).
