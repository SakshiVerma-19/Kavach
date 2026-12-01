# 🛡️ KAVACH: Knowledge-Augmented Visual and Analytics Crime Hub
### Comprehensive Project Dossier & Technical Specification

---

## 📌 Executive Summary

**KAVACH** (*Knowledge-Augmented Visual and Analytics Crime Hub*) is an advanced, enterprise-grade Decision Support System (DSS) and unified Crime Analytics Command Platform purpose-built for law enforcement agencies, investigating officers, forensic crime analysts, and departmental leadership.

Rooted in criminological theory and modern data-driven policing, KAVACH bridges disparate police records (First Information Reports, arrest logs, suspect profiles, witness accounts, and chargesheets) with real-time natural language conversational intelligence, physics-simulated entity-relationship graphs, geospatial GIS mapping, and financial transaction flow forensics.

The platform was designed and contextualized for the **Karnataka State Police** (Bengaluru Metropolitan Police zones) to address the operational realities of Indian policing: bilingual field communication (Kannada and English), low-latency offline resilience, strict privacy controls for non-investigative staff, and explainable decision support for court-admissible forensic reporting.

---

## 🎯 Problem Statement & Motivation

Traditional crime records management systems in law enforcement face several acute bottlenecks:

1. **Information Silos & Text-Heavy FIRs:** First Information Reports (FIRs) contain critical intelligence buried inside lengthy narrative sections (`BriefFacts`), making cross-case correlation tedious and manual.
2. **Delayed Syndicate Detection:** Organized criminal networks exploit jurisdictional boundaries. Mules, coordinators (kingpins), shell accounts, and getaway vehicles operate across police station limits without immediate visual link discovery.
3. **Language Barriers in Digital Tools:** Frontline officers predominantly interact in regional vernacular languages (such as Kannada), while analytical tools are almost exclusively in English, leading to underutilization.
4. **Lack of Explainability in Police AI:** Black-box machine learning models fail to gain trust in judicial proceedings. Officers require transparent, theory-backed explanations (e.g., Routine Activity Theory) for suspect prioritization and risk scoring.
5. **Privacy & Data Security Vulnerabilities:** Crime datasets contain sensitive Personally Identifiable Information (PII) including Aadhaar references, phone numbers, and bank account numbers. Non-investigative analysts must be shielded from raw PII while retaining access to statistical trends.

---

## 💎 Core Innovation Pillars & Capabilities

```
┌────────────────────────────────────────────────────────────────────────┐
│                        KAVACH CORE PILLARS                             │
├───────────────────┬───────────────────┬────────────────────────────────┤
│ 1. Conversational │ 2. Entity Graph   │ 3. Spatial GIS                 │
│    Intel Chat     │    Workspace      │    Mapping                     │
│    (Bilingual/TTS)│    (Verlet Sim)   │    (Hotspot Polygons)          │
├───────────────────┼───────────────────┼────────────────────────────────┤
│ 4. Money Trail    │ 5. Decision       │ 6. Role-Based Access           │
│    Forensics      │    Support (RAT)  │    & PII Sanitization          │
│    (Multi-hop)    │    (XAI Engine)   │    (4 Clearance Tiers)         │
└───────────────────┴───────────────────┴────────────────────────────────┘
```

### 1. Conversational Crime Intelligence Engine
- **Bilingual NLP Understanding:** Fully localized conversational parser supporting natural language text and speech queries in both **English** and **Kannada (ಕನ್ನಡ)**.
- **Regex/keyword retrieval, NOT an LLM:** `POST /api/chat` lowercases input and applies `\b\d{10,18}\b` (18-digit CrimeNo `LIKE %…%`) and `\b(?:case|fir|master|id|pratishtha|record)\s*(?:no|num|id)?\.?\s*:?\s*#?\s*(\d{1,15})\b` (case-ID **length-capped to 15 digits** so arbitrarily long digit strings can't overflow SQLite's 64-bit integer and trigger HTTP 500; `int()` on the capped string is always safe), plus in-Python substring matching on accused/victim names, stations, `CrimeMajorHead`/`CrimeMinorHead`, `BriefFacts`; returns one fixed-format record. No SQL is generated from user input (SQLAlchemy bound parameters).
- **Multimodal Web Speech Integration:**
  - **Speech-to-Text (STT):** Enables field officers to dictate hands-free queries through microphone input.
  - **Text-to-Speech (TTS):** Automatically speaks back case intelligence summaries and critical suspect warnings with language-specific pronunciation and clearance-aware PII scrubbing.
- **Dynamic Case Report Synthesis:** Queries such as *"explain case no 1"* or *"show cases registered at Koramangala"* generate structured intelligence dossiers detailing case status, registration dates, complainant profiles, accused rosters, and modus operandi.
- **Interactive Citation Badges:** AI outputs embed interactive FIR tokens (e.g., `[FIR: 104430006202600001]`). Clicking a token directly synchronizes the visual workspace (focusing the graph node, positioning the GIS map, and opening the right-panel dossier).
- **Dual-Mode Offline Resilience:** If the primary FastAPI backend is offline, the client routes queries through a local **rule-based** fallback (`queryOfflineFallback` in `src/data/offlineFallback.ts`). **This is not an LLM** and not a database router: it applies regexes + keyword checks over in-browser cases and returns hardcoded responses. The `POST /api/chat` backend is likewise non-LLM regex/keyword retrieval, and now requires a signed `Authorization: Bearer` token.

### 2. Physics-Simulated Entity Network Graph
- **Custom Verlet Force Simulation:**
  - **Repulsive Forces:** Modeled after Coulomb's electrostatic law ($F \propto 1/r^2$) to repel overlapping nodes.
  - **Spring Tension:** Hooke's law forces maintaining proportional link distances between connected entities.
  - **Center Gravitation:** Damped central pull keeping disconnected components centered on screen.
  - **Velocity Damping:** Prevents chaotic oscillations, ensuring rapid convergence to an equilibrium state.
- **Entity Classification & Visual Semantics:**
  - 📂 **FIR / Case Nodes (Blue):** Represent registered crime events.
  - 👤 **Accused / Suspect Nodes (Red/Rose):** Highlighted with specialized visual badges for `Kingpin` and `Mule`.
  - 💳 **Bank Account Nodes (Amber):** Financial touchpoints flagged with account holder metadata.
  - 🚗 **Vehicle Nodes (Purple):** Physical transport assets linked to crime scenes.
  - 🛡️ **Victim / Complainant Nodes (Emerald):** Affected citizens and reporting individuals.
- **Interactive Investigation Controls:**
  - **Node Dragging & Pinning:** Real-time pointer interaction allowing analysts to reorganize clusters manually.
  - **Dynamic Node Spacing Slider:** Scales simulation repulsion constants between 50px and 200px.
  - **Focus Mode:** Clicking any entity isolates that node and its 1-hop direct neighbors while hiding unrelated graph components.
  - **Sub-string Search Filter:** Live search bar instantly highlights matching suspect names, vehicle plates, or FIR numbers.

### 3. Spatial GIS Mapping & Hotspot Analytics
- **Cartographic Precision:** Integrated with [Leaflet](https://leafletjs.com/) and CartoDB Positron vector tiles centered over Bengaluru metropolitan coordinates.
- **Dynamic Threat Hot Zones:** Interactive circle overlays that visually convey spatial density, crime radius, and potential offender dispersal zones.
- **Multi-Factor Tactical Filters:**
  - **Crime Major Head:** Cyber Crime, Property Crime, Economic Offenses, Narcotics, etc.
  - **Severity:** Heinous vs. Non-Heinous classifications.
  - **Temporal Windows:** Diurnal filtering differentiating between `Day` offenses (06:00 – 18:00) and `Night` offenses (18:00 – 06:00).
- **Map-to-Dossier Bidirectional Linkage:** Clicking any coordinate pin highlights the corresponding case file in the Right Panel and cites it in the Left Panel chat.
- **XSS-safe Leaflet Popups:** popup strings are built with every data-derived value **HTML-escaped** (`& < > " '` → entities; `escapeHtml` in `src/components/SpatialMap.tsx`); hardcoded `color`/`style` are constants; PII-masked for Analyst.

### 4. Interactive Financial Trail Forensics (Money Trail)
- **Visual Fund Dispersion:** High-performance horizontal panning interface tracing layered financial transactions across multi-hop laundering chains.
- **Laundering Pipeline Stages:**
  - **Stage 0 (Victim Source):** Original debit point from victim's savings account.
  - **Stage 1 (Mule Node 1):** Immediate local cash withdrawal or quick electronic pass-through.
  - **Stage 2 & 3 (Corporate Shell Nodes):** Distribution across fabricated corporate accounts.
  - **Stage 4 (Layering Node):** Splitting transactions into micro-amounts to bypass AML threshold alerts.
  - **Stage 5 (Offshore Destination):** Final off-ramp into foreign secrecy jurisdictions (e.g., Seychelles bank entities).
- **Account Node Synchronization:** Clicking any transaction card loads detailed account holder, balance, and risk profiles into the decision support inspector.

### 5. Criminological Decision Support Framework (RAT & XAI)
- **Routine Activity Theory (RAT) Scoring:** Rather than treating crime as stochastic, KAVACH implements Lawrence Cohen and Marcus Felson's criminological formula:
  $$\text{Crime Risk} = f(\text{Motivated Offender}, \text{Suitable Target}, \text{Absence of Capable Guardian})$$
  - $\text{Motivated Offender Score}$ ($0 - 100$): Evaluates suspect intent, economic desperation, and syndicate dependency.
  - $\text{Target Suitability Score}$ ($0 - 100$): Assesses vulnerability of victims, unmonitored ATMs, or vacant homes.
  - $\text{Absence of Capable Guardian Score}$ ($0 - 100$): Incorporates lighting conditions, lack of CCTV, or delayed police patrol intervals.
  - $\text{Overall Risk Index}$: Weighted composite identifying imminent recidivism or high-threat operations.
- **Socio-Demographic & Environmental Stress Indices:**
  - Offender Age and Age-Crime curve positioning.
  - Economic Stress Index based on regional employment indicators.
  - Urbanization Density Score of the crime locus.
  - Prior Criminal History Count from state police databases.
- **Explainable AI (XAI) Audit Trail:** Step-by-step plain-text justifications showing why an entity was scored at a particular risk level and how its modus operandi ties to known syndicate patterns.
- **Aggregate Visual Statistics:** Built-in Recharts distribution graphs displaying real-time crime head frequencies across the precinct database.

### 6. Role-Based Access Control (RBAC) & Automated PII Sanitization
- **Four Distinct Law Enforcement Roles:**
  1. `Investigator`: Operational field agents requiring complete unmasked case dossiers, phone numbers, and suspect associations.
  2. `Analyst`: Intelligence researchers analyzing aggregate trends, crime graphs, and syndicates; all PII is automatically redacted.
  3. `Supervisor`: Police Inspectors and ACPs overseeing case clearance rates, IO allocations, and arrest workflows.
  4. `Policymaker`: Commissioners and Ministry officials evaluating macro resource allocation, departmental policy, and hot zones.
- **Server-Side Role Enforcement + Signed Tokens:**
  - `POST /api/auth/login` issues a **signed HS256 (JWT-compatible) token** carrying `sub`, `name`, `role`, `iat`, `exp` (`backend/security.py`, HMAC-SHA256, secret `KAVACH_SECRET_KEY`, TTL `KAVACH_TOKEN_TTL_SECONDS`, no third-party JWT library).
  - `GET /api/cases` and `POST /api/chat` require `Authorization: Bearer <token>`; the role is verified from the token (constant-time signature check, expiry check, role membership check) and enforced **in a FastAPI dependency** (`Depends(require_role(...))`), never from client-supplied state. `401` missing/invalid/expired, `403` insufficient role. Login rejects unknown roles (`403`) and bad credentials/role/passkey (`401`).
  - The client cannot self-assign a role; `setRole` was removed, `role` is rendering-only.
- **Automated PII Sanitization Engine (server-side + client defense-in-depth):**
  - Phone Number Masking: `+91 98452 10924` ➔ `+91 98*** *****`
  - Bank Account Number Masking: `20194837493` ➔ `2019****493`
  - Person-name fields masked (`AccusedName`, `VictimName`, `ComplainantName`, `IO`, …); known + collected names scrubbed inside free text; phones + standalone 11-digit accounts scrubbed inside `BriefFacts`/`ModusOperandi`/chat text.
  - Applied **server-side for `Analyst`** in `/api/cases` and `/api/chat` (`backend/pii.py`), re-applied client-side across visual components, text-to-speech audio streams, and downloaded case reports.
- **Official Case Dossier PDF Generation:** One-click generation of court-admissible dossiers via `jspdf`, including classification banners, active scenario briefings, chat summaries, and timestamps.

---

## 📂 Pre-Seeded Tactical Scenarios

KAVACH incorporates three high-fidelity synthetic scenarios modeled after active investigation patterns in Karnataka:

```
┌────────────────────────────────────────────────────────────────────────┐
│                      PRE-SEEDED SCENARIO MATRIX                        │
├────────────┬─────────────────────────────┬──────────────┬──────────────┤
│ Scenario   │ Crime Focus                 │ Station Zone │ Key Suspects │
├────────────┼─────────────────────────────┼──────────────┼──────────────┤
│ Scenario 1 │ Organized ATM Skimming      │ Koramangala  │ Rajesh Kumar │
│            │ Syndicate (Hardware Cloning)│              │ Vikram Hegde │
├────────────┼─────────────────────────────┼──────────────┼──────────────┤
│ Scenario 2 │ Cross-Border Cyber Shell    │ Indiranagar  │ Sanjay Dutt  │
│            │ Account Money Trail         │              │ Priyadh Nair │
├────────────┼─────────────────────────────┼──────────────┼──────────────┤
│ Scenario 3 │ Repeat High-Risk Burglary   │ Jayanagar    │ Munna Bhai   │
│            │ & Housebreaking Syndicate   │              │              │
└────────────┴─────────────────────────────┴──────────────┴──────────────┘
```

1. **Scenario 1: Organized ATM Fraud Syndicate (Koramangala)**
   - *Modus Operandi:* Installation of physical magnetic strip skimmers and micro pinhole cameras on ATM fascias in Koramangala 3rd Block. Cloned cards used for late-night cash withdrawals.
   - *Key Entities:* Rajesh Kumar (Mule / A1 arrested on site) linked hierarchically to Vikram Hegde (Kingpin / A2 coordinator) operating multiple getaway two-wheelers.

2. **Scenario 2: Cross-Border Cyber Shell Account Money Trail (Indiranagar)**
   - *Modus Operandi:* High-value phishing and wire fraud funneled through rapid multi-tier banking hops.
   - *Key Entities:* Initial victim deposits layered through mule account `90876123450` into domestic shell entities (`90876123451` and `90876123452`), converted to overseas instruments, and parked in Seychelles shell account `90876123454`.

3. **Scenario 3: Repeat Residential Burglary Syndicate (Jayanagar)**
   - *Modus Operandi:* Night House Breaking (NHB) targeting affluent vacant residences during weekends. Suspects sever external utility power lines to disable security alarms before forcing iron window grilles.
   - *Key Entities:* Accused Munna Bhai (multiple prior offenses, high motivated offender score, high recidivism risk).

---

## 🗄️ Relational Database Schema Model

The backend leverages an SQLite relational database (`backend/kavach.db`) structured to match the official Karnataka Police FIR and Crime and Criminal Tracking Network & Systems (CCTNS) standards. The shipped `kavach.db` contains **50 `CaseMaster` rows**; if the table is empty, `seed_database()` auto-seeds synthetic cases, and `backend/import_all_sheets.py` can rebuild the DB from `dataset/police_synthetic_data.xlsx`. The browser fallback `MOCK_FIR_DATABASE` builds 58 cases. Case counts differ by mode — read `cases.length`, don't hardcode a number.

### 1. `CaseMaster` (Primary FIR Registry)
- `CaseMasterID` (INTEGER, PK): Internal surrogate identifier.
- `CrimeNo` (VARCHAR(18), UNIQUE): 18-digit globally unique police crime number.
- `CaseNo` (VARCHAR(20)): Local station sequential FIR number.
- `CrimeRegisteredDate` (DATETIME): Timestamp when FIR was formally registered.
- `IncidentFromDate` (DATETIME): Timestamp when the alleged crime occurred.
- `latitude` / `longitude` (FLOAT): Geographic scene coordinates.
- `PoliceStation` (VARCHAR(100)): Handling police station jurisdiction.
- `CrimeCategory` (VARCHAR(50)): Classification category (FIR, NCR, etc.).
- `GravityOffence` (VARCHAR(30)): "Heinous" or "Non-Heinous".
- `CrimeMajorHead` (VARCHAR(100)): Broad crime category (Cyber Crime, Property Crime, etc.).
- `CrimeMinorHead` (VARCHAR(100)): Specific sub-category (ATM Fraud, Night Burglary, etc.).
- `BriefFacts` (TEXT): Full incident narrative in English.
- `BriefFactsKannada` (TEXT): Full incident narrative in Kannada.
- `CaseStatus` (VARCHAR(50)): Investigation state ("Under Investigation", "Chargesheeted").

### 2. `Accused` (Suspects & Syndicate Members)
- `AccusedMasterID` (INTEGER, PK): Primary key.
- `CaseMasterID` (INTEGER, FK): Reference to `CaseMaster`.
- `AccusedName` (VARCHAR(100)): Name of the accused.
- `PersonID` (VARCHAR(20)): Police person tag (e.g., "A1", "A2").
- `AgeYear` / `Gender` (INT / VARCHAR(10)): Demographic descriptors.
- `PhoneNo` (VARCHAR(25)): Registered or traced telephone number (subject to PII masking).
- `RiskScoreOverall` (INT): Composite Routine Activity Theory danger score ($0 - 100$).
- `MotivatedOffender` / `TargetSuitability` / `AbsenceOfGuardian` (INT): RAT component scores.
- `SocioEconomicIndex` / `UrbanizationDensity` / `CriminalHistoryCount` (INT): Contextual stress factors.
- `IsMule` (BOOLEAN): Flag indicating financial or logistics mule status.
- `IsKingpin` (BOOLEAN): Flag indicating syndicate leadership/coordination role.
- `ModusOperandi` (TEXT): Criminological summary of habitual offense methods.

### 3. `ComplainantDetails` (Reporting Individuals)
- `ComplainantID` (INTEGER, PK): Primary key.
- `CaseMasterID` (INTEGER, FK): Reference to `CaseMaster`.
- `ComplainantName` (VARCHAR(100)): Full name.
- `AgeYear` / `Gender` / `Occupation` (INT / VARCHAR): Profile metadata.

### 4. `Victim` (Affected Parties)
- `VictimID` (INTEGER, PK): Primary key.
- `CaseMasterID` (INTEGER, FK): Reference to `CaseMaster`.
- `VictimName` (VARCHAR(100)): Name of the victim.
- `AgeYear` / `Gender` (INT / VARCHAR): Demographics.
- `VictimPolice` (VARCHAR(50)): Category of victim (Citizen, Police Officer, Commercial Entity).

### 5. `ArrestSurrender` (Apprehension Records)
- `ArrestSurrenderID` (INTEGER, PK): Primary key.
- `CaseMasterID` (INTEGER, FK): Reference to `CaseMaster`.
- `AccusedMasterID` (INTEGER, FK): Accused individual apprehended.
- `ArrestSurrenderDate` (DATETIME): Date and time of custody.
- `PoliceStationID` (INTEGER, FK): Station making the apprehension.
- `IOID` (INTEGER, FK): Investigating Officer executing the custody.
- `ArrestSurrenderTypeID` (INTEGER): Status indicator ($1 = \text{Arrested}, 2 = \text{Surrendered}$).

### 6. `ChargesheetDetails` (Judicial Dispositions)
- `CSID` (INTEGER, PK): Primary key.
- `CaseMasterID` (INTEGER, FK): Reference to `CaseMaster`.
- `csdate` (DATETIME): Filing date with the magistrate.
- `cstype` (VARCHAR(50)): Type of chargesheet ("Final Report", "Supplementary").
- `IO` (VARCHAR(100)): Name of filing Investigating Officer.

---

## 🛠️ Technology Stack & Library Inventory

### Frontend Layer
| Technology / Package | Version | Purpose in KAVACH |
|:---|:---|:---|
| **Next.js** | `16.2.11` | React framework with App Router, server rendering, and optimized static asset delivery. |
| **React** | `19.2.4` | Component architecture and state hydration. |
| **Tailwind CSS** | `4.x` | Modern styling engine with custom cyber-grid background and tactical color palettes. |
| **Zustand** | `5.0.14` | Ultra-lightweight reactive global state management handling scenarios, auth, filters, and offline cases. |
| **Leaflet** | `1.9.4` | Interactive mobile-friendly GIS mapping with custom map pins and threat polygons. |
| **Recharts** | `3.10.0` | Composable charting library rendering crime head distributions. |
| **Framer Motion** | `12.42.2` | Fluid hardware-accelerated animations for drawer transitions and modal overlays. |
| **jsPDF** | `4.2.1` | Client-side vector PDF document compiler for official crime dossiers. |
| **html2canvas** | `1.4.1` | Canvas rendering utility for visual chart snapshotting into PDFs. |
| **Lucide React** | `1.26.0` | Clean vector iconography across tactical command panels. |
| **Web Speech API** | Native | Browser-native SpeechRecognition and SpeechSynthesis interfaces for STT and TTS. |

### Backend Layer
| Technology / Package | Version | Purpose in KAVACH |
|:---|:---|:---|
| **Python** | `3.11+` | Core programming language for API and data services. |
| **FastAPI** | `0.111+` | Asynchronous, high-throughput RESTful API framework. |
| **Uvicorn** | `0.30+` | Lightning-fast ASGI web server implementation. |
| **SQLAlchemy** | `2.0+` | Python SQL toolkit and Object Relational Mapper (ORM). |
| **Pydantic** | `2.9+` | Runtime data validation and typed serialization schemas. |
| **SQLite 3** | `3.x` | Zero-configuration serverless relational database engine. |

---

## 🔒 Security, Clearance & Test Credentials

The portal implements strict clearance-based authentication with pre-seeded personnel accounts:

```
┌────────────────────────────────────────────────────────────────────────┐
│                     LAW ENFORCEMENT ACCESS MATRIX                      │
├───────────┬──────────────────┬──────────────┬──────────────┬───────────┤
│ Badge ID  │ Personnel Name   │ Clearance    │ Passkey      │ PII Mask  │
├───────────┼──────────────────┼──────────────┼──────────────┼───────────┤
│ KGID-1001 │ Ramesh Swamy     │ Investigator │ investigator │ Disabled  │
│ KGID-1002 │ Sneha Patil      │ Analyst      │ analyst      │ ENABLED   │
│ KGID-1003 │ ACP Manjunath    │ Supervisor   │ supervisor   │ Disabled  │
│ KGID-1004 │ DG Commissioner  │ Policymaker  │ policymaker  │ Disabled  │
└───────────┴──────────────────┴──────────────┴──────────────┴───────────┘
```

> **PII Masking Verification:** When logging in with `KGID-1002` (Analyst), observe how suspect phone numbers and bank accounts are automatically masked (`+91 98*** *****`) in the right-side dossier, the AI chat responses, and any generated PDF reports. Masking is enforced **server-side** in `/api/cases` and `/api/chat` for the `Analyst` role (from the signed token) and re-applied client-side.

---

## 🚀 Setup & Execution Guide

### 1. Backend Service
```bash
# Navigate to the backend directory
cd backend

# Create and activate python virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1   # Windows PowerShell
# source venv/bin/activate    # Linux / macOS

# Install dependencies
pip install -r requirements.txt

# Run server
python main.py
# Server binds to http://127.0.0.1:8000
# OpenAPI Docs available at http://127.0.0.1:8000/docs
```

### 2. Frontend Application
```bash
# Return to root directory
cd ..

# Install npm packages
npm install

# Start Next.js development server
npm run dev
# Application starts at http://localhost:3000
```

---

## ☁️ Cloud & Serverless Deployment

KAVACH is configured for serverless deployment on **Zoho Catalyst (AppSail)**:
- **`catalyst.json` / `.catalystrc`:** Project definition and CLI deployment bindings.
- **`backend/app-config.json`:** AppSail runtime configuration (`python_3_11`, 256MB RAM) with predeploy binary wheel installation scripts.
- **Dynamic Port & Storage Resolution:** `backend/database.py` automatically detects when it is operating within the Catalyst environment (`X_ZOHO_CATALYST_LISTEN_PORT`), dynamically replicating `kavach.db` into the writable `/tmp` scratch volume to preserve state across serverless invocations.
- **Adaptive URL Resolution:** Frontend dynamically routes requests to either `http://localhost:8000` (local dev) or the secure hosted Catalyst AppSail gateway (`https://kavach-backend-50044340370.development.catalystappsail.in`).

---

## 🔮 Future Enhancements & Roadmap

1. **Automated CDR (Call Detail Record) Parsing:** Ingesting telecom provider Excel dumps directly into the graph workspace to plot tower hops and call frequency matrices.
2. **Predictive Patrol Route Optimization:** Generating GIS-based patrol waypoints using Bayesian spatio-temporal recurrence forecasting.
3. **Face Recognition & ANPR CCTV Integration:** Associating traffic camera Automated Number Plate Recognition (ANPR) feeds with vehicle nodes on the GIS canvas.
4. **Inter-State Crime Database Federation:** Connecting national CCTNS APIs to synchronize inter-state suspect arrest histories in real time.

