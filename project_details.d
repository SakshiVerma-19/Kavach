# KAVACH: Knowledge-Augmented Visual and Analytics Crime Hub

## Overview
**KAVACH** is an advanced decision support system and crime analytics platform meticulously designed for law enforcement agencies. It serves as a unified hub for crime analysis by integrating natural language processing, spatial mapping, and network graph visualization. The platform enables analysts and investigating officers to trace illegal transactions, identify crime patterns, and dismantle criminal syndicates effectively.

---

## Key Features & Functionality

### 1. Conversational Crime Intel Chat
- **Multilingual Support:** Accepts natural language queries (text and speech) in English and Kannada.
- **Intelligent Retrieval:** Directly searches the database to retrieve specific FIR/case details (e.g., "explain case no 1").
- **Automated Intelligence Reports:** Dynamically generates structured reports that highlight case metadata, complainants, victims, suspects, and facts.
- **Offline Resilience:** Gracefully falls back to a client-side mock LLM database router if the primary backend is unavailable.
- **Data Privacy & Security:** Automatically sanitizes Personally Identifiable Information (PII) like phone numbers and bank account details for users in the Analyst role.

### 2. Entity Network Graph Workspace
- **Physics-Simulated Visualization:** Displays a dynamic node-link graph mapping relationships between Cases (FIRs), Suspects, Bank Accounts, Vehicles, and Victims.
- **Interactive Filtering & Search:** Allows users to isolate specific entities (e.g., searching for a specific suspect's name to highlight their network).
- **Focus Mode:** Clicking a node automatically hides unrelated entities, focusing purely on the selected node and its direct neighbors.
- **Customizable Layout:** Includes tools for adjusting graph spacing and resetting the canvas.

### 3. Spatial Mapping (GIS)
- **Real-Time Plotting:** Maps case locations visually using interactive Leaflet maps.
- **Dynamic Hot Zones:** Provides filter parameters (such as crime head, minor head, and severity) to visualize spatial crime clusters and hotspots.

### 4. Crime Scenarios
Features pre-seeded, high-fidelity data representing real-world criminal patterns for training and analysis:
- **Organized ATM Fraud Syndicate:** Details skimming operations, card cloning, and associated vehicles.
- **Cross-Border Money Trail:** Traces layered financial transactions from victims through corporate shell accounts to offshore entities.
- **High-Risk Repeat Burglary:** Identifies modus operandi patterns for night housebreaking (e.g., weekend targeting, cut power lines).

---

## System Architecture & Tech Stack

KAVACH is structured into a modern, decoupled two-tier architecture:

### Frontend Layer
A highly responsive, interactive user interface focused on rich visualizations and state management.
- **Framework:** [Next.js (v16.2)](https://nextjs.org/) with [React (v19.2)](https://react.dev/)
- **Styling:** [Tailwind CSS (v4)](https://tailwindcss.com/)
- **State Management:** [Zustand](https://zustand-demo.pmnd.rs/)
- **Mapping & GIS:** [Leaflet](https://leafletjs.com/)
- **Visualizations:** HTML Canvas/SVG, [Recharts](https://recharts.org/), [Framer Motion](https://www.framer.com/motion/)

### Backend Layer
A robust, fast, and scalable RESTful API handling data retrieval, LLM integration, and query resolution.
- **Framework:** [FastAPI (Python)](https://fastapi.tiangolo.com/)
- **Server:** Uvicorn
- **Database:** SQLite (`kavach.db`)
- **ORM:** SQLAlchemy (v2.0+)
- **Data Validation:** Pydantic (v2.9+)

---

## Database Schema Model

The underlying relational database (`kavach.db`) consists of several interconnected tables:

1. **CaseMaster:** The central hub storing Case IDs, globally unique Crime Numbers (`CrimeNo`), local sequential Case Numbers, dates, GIS coordinates, and detailed summaries.
2. **ComplainantDetails:** Contains biographical and occupational information about the individuals filing the FIR.
3. **Victim:** Stores details about the victims associated with specific cases.
4. **Accused:** Maintains profiles of suspects, including phone numbers, modus operandi (MO), risk parameters, socio-economic factors, and their specific role in a syndicate (e.g., Kingpin, Mule).
5. **ArrestSurrender:** Logs apprehension details including arrest/surrender types, locations, and the assigned Investigating Officers (IO).
6. **ChargesheetDetails:** Tracks the progression of cases, noting chargesheet registration dates, types, and the logging officers.

---

## Setup & Deployment

### Backend (FastAPI)
1. Navigate to the `backend/` directory.
2. Create and activate a Python virtual environment.
3. Install dependencies: `pip install -r requirements.txt`.
4. Run the server: `python main.py` (Hosts on `http://127.0.0.1:8000`).

### Frontend (Next.js)
1. Navigate to the project root directory.
2. Install dependencies: `npm install`.
3. Start the dev server: `npm run dev` (Hosts on `http://localhost:3000`).
