# KAVACH: Knowledge-Augmented Visual and Analytics Crime Hub

KAVACH is a decision support system and crime analytics platform designed for law enforcement agencies. It integrates a conversational intelligence engine with an interactive GIS mapping module and a physics-simulated entity network graph to analyze criminal syndicates, trace illegal transactions, and identify crime patterns.

---

## Architecture

The application is split into two primary layers:

1. **Frontend (Next.js Application):** A React-based interface powered by Tailwind CSS, Leaflet for spatial maps, Zustand for state management, and HTML Canvas/SVG for network graph visualizations.
2. **Backend (FastAPI Application):** A Python-based REST API that interfaces with an SQLite database via SQLAlchemy, providing endpoints for authentication, case retrieval, and chat query resolution.

---

## Features

### 1. Conversational Crime Intel Chat
- Supports natural language text and speech inputs in both English and Kannada.
- Integrates database-backed search to retrieve specific FIR/case details (e.g., searching for "case id: 001" or "explain case no 1").
- Automatically generates structured Intelligence Reports highlighting case metadata, complainants, victims, accused suspects, and brief facts.
- Gracefully falls back to a client-side mock LLM database router if the FastAPI backend is offline.
- Sanitizes Personally Identifiable Information (PII) like phone numbers and bank account numbers for users logged in under the Analyst role.

### 2. Entity Network Graph Workspace
- A physics-simulated node-link graph visualizing relationships between Cases (FIRs), Suspects, Bank Accounts, Vehicles, and Victims.
- Features dynamic search and filter controls to isolate specific entities (e.g., searching for "Munna Bhai" or a case number will hide all unrelated nodes and links).
- Supports interactive selection focus: clicking on any node hides all nodes and links except the selected node and its direct neighbors.
- Includes a graph spacing adjuster and click-to-reset canvas listeners.

### 3. Spatial Mapping (GIS)
- Real-time plotting of case locations on a Leaflet map.
- Features filter parameters (crime head, minor head, severity) to dynamically visualize hot zones and spatial crime clusters.

### 4. Crime Scenarios
Pre-seeded high-fidelity scenarios representing real-world criminal patterns:
- **Organized ATM Fraud Syndicate:** Skimming operations, card cloning, and vehicle associations.
- **Cross-Border Money Trail:** Tracing layered transactions from victims through corporate shell accounts to offshore Seychelles accounts.
- **High-Risk Repeat Burglary:** Night housebreaking patterns matching modus operandi (weekend targets, cut power lines).

---

## Database Schema

The SQLite database (`backend/kavach.db`) conforms to the following relational structure:
- **CaseMaster:** The central entity storing Case IDs, 18-digit globally unique Crime Numbers (`CrimeNo`), local sequential Case Numbers (`CaseNo`), dates, coordinates, and case details.
- **ComplainantDetails:** Links complainant biographical and occupational details to a case.
- **Victim:** Links victims involved in a case.
- **Accused:** Stores details on suspects, including phone numbers, modus operandi, risk parameters, socio-economic factors, and syndicate roles (e.g., Mule or Kingpin).
- **ArrestSurrender:** Logs arrest details, surrender types, locations, and Investigating Officers (IO).
- **ChargesheetDetails:** Tracks chargesheet registration dates, types, and logging officers.

---

## Installation and Setup

Follow these steps to run the application locally.

### Backend Setup (FastAPI)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a Python virtual environment:
   ```bash
   python -m venv venv
   source venv/Scripts/activate # On Windows: venv\Scripts\activate
   ```

3. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run the FastAPI server:
   ```bash
   python main.py
   ```
   The backend server will run on `http://127.0.0.1:8000`.

### Frontend Setup (Next.js)

1. Navigate to the root directory of the project:
   ```bash
   cd ..
   ```

2. Install the Node packages:
   ```bash
   npm install
   ```

3. Run the Next.js development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser to access the dashboard.
