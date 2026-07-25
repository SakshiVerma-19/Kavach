import uvicorn
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
from pydantic import BaseModel
from typing import List, Optional
import models
from database import engine, Base, get_db

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="KAVACH API",
    description="Python FastAPI Crime Analytics & Decision Support Engine",
    version="1.0.0"
)

# Enable CORS for frontend (Next.js runs on port 3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------------------------------
# PYDANTIC MODEL SCHEMAS
# ----------------------------------------------------

class LoginRequest(BaseModel):
    badgeId: str
    password: str
    role: str

class UserProfile(BaseModel):
    name: str
    badgeId: str
    role: str

class ChatRequest(BaseModel):
    query: str
    language: str # 'EN' | 'KN'

class ChatResponse(BaseModel):
    text: str
    citations: List[str]


MOCK_USERS = {
    "KGID-1001": {"name": "Ramesh Swamy", "role": "Investigator", "password": "investigator"},
    "KGID-1002": {"name": "Sneha Patil", "role": "Analyst", "password": "analyst"},
    "KGID-1003": {"name": "ACP Manjunath", "role": "Supervisor", "password": "supervisor"},
    "KGID-1004": {"name": "DG Commissioner", "role": "Policymaker", "password": "policymaker"},
}

def seed_database(db: Session):
    if db.query(models.CaseMaster).count() > 0:
        return # Database already seeded

    print("Seeding database with synthetic crime logs...")
    
    # Coordinates mapping
    coords = {
        "Koramangala": (12.9352, 77.6245),
        "Indiranagar": (12.9719, 77.6412),
        "Jayanagar": (12.9308, 77.5830),
        "Whitefield": (12.9698, 77.7500),
        "Majestic": (12.9767, 77.5729),
        "HSRLayout": (12.9105, 77.6450),
        "Malleshwaram": (12.9961, 77.5714)
    }

    # 1. Koramangala Case 1 (ATM Skimming)
    case1 = models.CaseMaster(
        CrimeNo="104430006202600001",
        CaseNo="202600001",
        CrimeRegisteredDate=datetime.strptime("2026-07-15T09:30:00Z", "%Y-%m-%dT%H:%M:%SZ"),
        IncidentFromDate=datetime.strptime("2026-07-14T23:00:00Z", "%Y-%m-%dT%H:%M:%SZ"),
        latitude=coords["Koramangala"][0] + 0.002,
        longitude=coords["Koramangala"][1] - 0.003,
        PoliceStation="Koramangala Police Station",
        CrimeCategory="FIR",
        GravityOffence="Non-Heinous",
        CrimeMajorHead="Cyber Crime",
        CrimeMinorHead="ATM Fraud",
        BriefFacts="Complainant reported that an unauthorized withdrawal of INR 40,000 occurred from his account via an ATM in Koramangala 3rd Block. Security footage reveals a suspect wearing a black helmet and visor entering the kiosk. Forensic audit of the ATM slot revealed a miniature magnetic strip skimmer and a micro pinhole camera attached to the keypad panel. Accused Rajesh Kumar (A1) arrested on site during card swap.",
        BriefFactsKannada="ಕೋರಮಂಗಲ 3ನೇ ಬ್ಲಾಕ್‌ನ ಎಟಿಎಂನಿಂದ ತಮ್ಮ ಖಾತೆಯಿಂದ 40,000 ರೂ.ಗಳ ಅನಧಿಕೃತ ನಗದು ವಿತ್‌ಡ್ರಾ ಮಾಡಲಾಗಿದೆ ಎಂದು ದೂರುದಾರರು ವರದಿ ಮಾಡಿದ್ದಾರೆ. ಕಪ್ಪು ಹೆಲ್ಮೆಟ್ ಧರಿಸಿದ ಶಂಕಿತ ವ್ಯಕ್ತಿ ಎಟಿಎಂ ಒಳಗೆ ಪ್ರವೇಶಿಸುತ್ತಿರುವುದು ಸಿಸಿಟಿವಿಯಲ್ಲಿ ಕಂಡುಬಂದಿದೆ. ಎಟಿಎಂ ಸ್ಲಾಟ್ ಪರಿಶೀಲಿಸಿದಾಗ ಮ್ಯಾಗ್ನೆಟಿಕ್ ಸ್ಟ್ರಿಪ್ ಸ್ಕಿಮ್ಮರ್ ಮತ್ತು ಕೀಪ್ಯಾಡ್ ಬಳಿ ಸಣ್ಣ ಕ್ಯಾಮೆರಾ ಪತ್ತೆಯಾಗಿದೆ. ಕಾರ್ಡ್ ಬದಲಾಯಿಸುವಾಗ ಆರೋಪಿ ರಾಜೇಶ್ ಕುಮಾರ್ (A1) ನನ್ನು ಸ್ಥಳದಲ್ಲೇ ಬಂಧಿಸಲಾಗಿದೆ.",
        CaseStatus="Under Investigation"
    )
    db.add(case1)
    db.commit()

    db.add(models.ComplainantDetails(CaseMasterID=case1.CaseMasterID, ComplainantName="Venkatesh Prasad", AgeYear=45, Occupation="IT Consultant", Gender="Male"))
    db.add(models.Victim(CaseMasterID=case1.CaseMasterID, VictimName="Venkatesh Prasad", AgeYear=45, Gender="Male"))
    db.add(models.Accused(
        CaseMasterID=case1.CaseMasterID, AccusedName="Rajesh Kumar", AgeYear=28, Gender="Male", PersonID="A1",
        PhoneNo="+91 98452 10924", RiskScoreOverall=71, MotivatedOffender=75, TargetSuitability=60, AbsenceOfGuardian=80,
        SocioEconomicIndex=82, UrbanizationDensity=90, CriminalHistoryCount=1, IsMule=True,
        ModusOperandi="ATM Card Skimming. Withdraws cash late-night using cloned cards."
    ))
    db.add(models.Accused(
        CaseMasterID=case1.CaseMasterID, AccusedName="Vikram Hegde", AgeYear=42, Gender="Male", PersonID="A2",
        PhoneNo="+91 91104 28493", RiskScoreOverall=82, MotivatedOffender=90, TargetSuitability=85, AbsenceOfGuardian=70,
        SocioEconomicIndex=20, UrbanizationDensity=85, CriminalHistoryCount=7, IsKingpin=True,
        ModusOperandi="Syndicate Coordinator. Distributes cloned cards to mules."
    ))
    db.commit()

    # 2. Indiranagar Case 10 (Shell money trail)
    case10 = models.CaseMaster(
        CrimeNo="104430006202600010",
        CaseNo="202600010",
        CrimeRegisteredDate=datetime.strptime("2026-07-21T15:30:00Z", "%Y-%m-%dT%H:%M:%SZ"),
        IncidentFromDate=datetime.strptime("2026-07-20T10:00:00Z", "%Y-%m-%dT%H:%M:%SZ"),
        latitude=coords["Indiranagar"][0] + 0.001,
        longitude=coords["Indiranagar"][1] + 0.003,
        PoliceStation="Indiranagar Police Station",
        CrimeCategory="FIR",
        GravityOffence="Heinous",
        CrimeMajorHead="Cyber Crime",
        CrimeMinorHead="Online Investment Scam",
        BriefFacts="Victim Harish Murthy was defrauded of INR 15,00,000 under the pretext of a high-yield crypto investment program. Funds were transferred online to HDFC account 90876123450 under the name Priyadh Nair (A5). Cyber Cell analysis revealed the funds were immediately structured and layered through three shell companies (Apex Shell, Global Trade, Skyline Holdings) before being routed to a Seychelles offshore account. Accused Sanjay Dutt (A4) flagged as kingpin coordinating the shell chain.",
        BriefFactsKannada="ಹೆಚ್ಚಿನ ಲಾಭದ ಆಮಿಷ ಒಡ್ಡಿ ಹರೀಶ್ ಮೂರ್ತಿ ಎಂಬುವರಿಂದ 15,00,000 ರೂ.ಗಳನ್ನು ಆನ್‌ಲೈನ್ ಮೂಲಕ ವರ್ಗಾಯಿಸಿಕೊಂಡು ವಂಚಿಸಲಾಗಿದೆ. ಈ ಹಣವು ಪ್ರಿಯಾ ನಾಯರ್ (A5) ಹೆಸರಿನ ಎಚ್‌ಡಿಎಫ್‌ಸಿ ಖಾತೆಗೆ 90876123450 ವರ್ಗಾವಣೆಯಾಗಿದೆ. ಸೈಬರ್ ಸೆಲ್ ತನಿಖೆಯಲ್ಲಿ ಈ ಹಣವನ್ನು ತಕ್ಷಣವೇ ಮೂರು ಶೆಲ್ ಕಂಪನಿಗಳ ಮೂಲಕ ವರ್ಗಾವಣೆ ಮಾಡಿ ಅಂತಿಮವಾಗಿ ಸೆಶೆಲ್ಸ್ ಆಫ್‌ಶೋರ್ ಖಾತೆಗೆ ರವಾನಿಸಲಾಗಿದೆ ಎಂದು ತಿಳಿದುಬಂದಿದೆ. ಸಂಜಯ್ ದತ್ (A4) ಈ ಜಾಲದ ರೂವಾರಿಯಾಗಿದ್ದಾನೆ.",
        CaseStatus="Under Investigation"
    )
    db.add(case10)
    db.commit()

    db.add(models.ComplainantDetails(CaseMasterID=case10.CaseMasterID, ComplainantName="Harish Murthy", AgeYear=52, Occupation="Business Owner", Gender="Male"))
    db.add(models.Victim(CaseMasterID=case10.CaseMasterID, VictimName="Harish Murthy", AgeYear=52, Gender="Male"))
    db.add(models.Accused(
        CaseMasterID=case10.CaseMasterID, AccusedName="Priyadh Nair", AgeYear=31, Gender="Female", PersonID="A5",
        PhoneNo="+91 99281 74619", RiskScoreOverall=67, MotivatedOffender=55, TargetSuitability=70, AbsenceOfGuardian=80,
        SocioEconomicIndex=65, UrbanizationDensity=80, CriminalHistoryCount=0, IsMule=True,
        ModusOperandi="Account Mule. Receives direct deposit from victim and passes them to shell companies."
    ))
    db.add(models.Accused(
        CaseMasterID=case10.CaseMasterID, AccusedName="Sanjay Dutt", AgeYear=35, Gender="Male", PersonID="A4",
        PhoneNo="+91 98864 12345", RiskScoreOverall=80, MotivatedOffender=80, TargetSuitability=90, AbsenceOfGuardian=70,
        SocioEconomicIndex=30, UrbanizationDensity=95, CriminalHistoryCount=3, IsKingpin=True,
        ModusOperandi="Shell Company Layering. Registers fake businesses and opens corporate bank accounts."
    ))
    db.commit()

    # 3. Jayanagar Case 20 (Repeat Burglary)
    case20 = models.CaseMaster(
        CrimeNo="104430006202600020",
        CaseNo="202600020",
        CrimeRegisteredDate=datetime.strptime("2026-07-10T08:00:00Z", "%Y-%m-%dT%H:%M:%SZ"),
        IncidentFromDate=datetime.strptime("2026-07-10T00:00:00Z", "%Y-%m-%dT%H:%M:%SZ"),
        latitude=coords["Jayanagar"][0] + 0.003,
        longitude=coords["Jayanagar"][1] - 0.002,
        PoliceStation="Jayanagar Police Station",
        CrimeCategory="FIR",
        GravityOffence="Heinous",
        CrimeMajorHead="Theft",
        CrimeMinorHead="Housebreaking by Night",
        BriefFacts="Locked villa in Jayanagar 4th Block burglarized between 12:00 AM and 03:00 AM. Gold ornaments worth INR 12,00,000 and cash INR 3,00,000 stolen. CCTV cameras disabled by cutting main power cable. Modus Operandi matches repeat offender Munna Bhai (A7).",
        BriefFactsKannada="ಜಯನಗರ 4ನೇ ಬ್ಲಾಕ್‌ನಲ್ಲಿ ಬೀಗ ಹಾಕಿದ್ದ ಮನೆಯಲ್ಲಿ ಮಧ್ಯರಾತ್ರಿ ಕಳ್ಳತನ ನಡೆದಿದೆ. 12,00,000 ರೂ. ಮೌಲ್ಯದ ಚಿನ್ನದ ಒಡವೆಗಳು ಕಳುವಾಗಿವೆ. ಪವರ್ ಕಟ್ ಮಾಡಿ ಸಿಸಿಟಿವಿ ಆಫ್ ಮಾಡಲಾಗಿತ್ತು. ಇದು ಮುನ್ನಾ ಭಾಯ್ (A7) ತಂತ್ರವಾಗಿದೆ.",
        CaseStatus="Charge Sheeted"
    )
    db.add(case20)
    db.commit()

    db.add(models.ComplainantDetails(CaseMasterID=case20.CaseMasterID, ComplainantName="Ananth Ram", AgeYear=58, Occupation="Software Director", Gender="Male"))
    db.add(models.Victim(CaseMasterID=case20.CaseMasterID, VictimName="Ananth Ram", AgeYear=58, Gender="Male"))
    db.add(models.Accused(
        CaseMasterID=case20.CaseMasterID, AccusedName="Munna Bhai", AgeYear=29, Gender="Male", PersonID="A7",
        PhoneNo="+91 90082 38491", RiskScoreOverall=93, MotivatedOffender=95, TargetSuitability=90, AbsenceOfGuardian=95,
        SocioEconomicIndex=90, UrbanizationDensity=88, CriminalHistoryCount=12, IsKingpin=False,
        ModusOperandi="Night Housebreaking. Targets locked houses, cuts power lines and grids."
    ))
    db.add(models.Accused(
        CaseMasterID=case20.CaseMasterID, AccusedName="Jagdish Rao", AgeYear=33, Gender="Male", PersonID="A8",
        PhoneNo="+91 81234 56789", RiskScoreOverall=85, MotivatedOffender=85, TargetSuitability=80, AbsenceOfGuardian=90,
        SocioEconomicIndex=95, UrbanizationDensity=75, CriminalHistoryCount=6,
        ModusOperandi="Lookout and gatekeeper during breaks."
    ))
    db.add(models.ChargesheetDetails(CaseMasterID=case20.CaseMasterID, csdate=datetime.now(), cstype="Chargesheet", IO="Inspector Prasad"))
    db.commit()

    # Generate 52 additional records to hit 55+ cases in SQL DB
    stations_list = [
        "Koramangala Police Station", "Indiranagar Police Station", 
        "Jayanagar Police Station", "Whitefield Police Station", 
        "Majestic Police Station", "HSRLayout Police Station", "Malleshwaram Police Station"
    ]
    majors = ["Cyber Crime", "Theft", "Robbery", "Violence"]
    minors = {
        "Cyber Crime": ["ATM Fraud", "Phishing", "Online Investment Scam"],
        "Theft": ["Housebreaking by Night", "Vehicle Theft", "Shoplifting"],
        "Robbery": ["Chain Snatching", "ATM Mugging"],
        "Violence": ["Assault", "Public Brawl"]
    }

    for i in range(52):
        station_name = stations_list[i % len(stations_list)]
        major_head = majors[i % len(majors)]
        minor_head = minors[major_head][i % len(minors[major_head])]
        lat, lng = coords[station_name.split(" ")[0]]
        
        c = models.CaseMaster(
            CrimeNo=f"10443000620269{str(i).zfill(4)}",
            CaseNo=f"220{str(i).zfill(3)}",
            CrimeRegisteredDate=datetime.now(),
            IncidentFromDate=datetime.now(),
            latitude=lat + (i * 0.0001) - 0.002,
            longitude=lng + (i * 0.0001) - 0.002,
            PoliceStation=station_name,
            CrimeCategory="FIR",
            GravityOffence="Non-Heinous" if i % 2 == 0 else "Heinous",
            CrimeMajorHead=major_head,
            CrimeMinorHead=minor_head,
            BriefFacts=f"FastAPI Generated Case {i+1} registered under {major_head} at {station_name}.",
            BriefFactsKannada=f"ಸಿಸ್ಟಮ್ ಜನರೇಟ್ ಮಾಡಿದ ಪ್ರಕರಣ {i+1} ದಾಖಲಾಗಿದೆ. {station_name} ವ್ಯಾಪ್ತಿಯಲ್ಲಿದೆ.",
            CaseStatus="Under Investigation"
        )
        db.add(c)
        db.commit()
        db.add(models.ComplainantDetails(CaseMasterID=c.CaseMasterID, ComplainantName=f"Complainant {i+1}", AgeYear=30 + (i % 20), Occupation="Salaried", Gender="Male"))
        db.add(models.Victim(CaseMasterID=c.CaseMasterID, VictimName=f"Victim {i+1}", AgeYear=30 + (i % 20), Gender="Male"))
        
        # Link Rajesh as accused occasionally to simulate repeat patterns
        if i % 4 == 0:
            db.add(models.Accused(
                CaseMasterID=c.CaseMasterID, AccusedName="Rajesh Kumar", AgeYear=28, Gender="Male", PersonID="A1",
                PhoneNo="+91 98452 10924", RiskScoreOverall=71, MotivatedOffender=75, TargetSuitability=60, AbsenceOfGuardian=80,
                SocioEconomicIndex=82, UrbanizationDensity=90, CriminalHistoryCount=1, IsMule=True,
                ModusOperandi="ATM Card Skimming."
            ))
        db.commit()

    print("Database seeding completed.")

# ----------------------------------------------------
# API ROUTER ENDPOINTS
# ----------------------------------------------------

@app.post("/api/auth/login", response_model=UserProfile)
def login(request: LoginRequest):
    badge_id = request.badgeId.upper()
    user = MOCK_USERS.get(badge_id)
    
    if user and user["password"] == request.password and user["role"] == request.role:
        return UserProfile(
            name=user["name"],
            badgeId=badge_id,
            role=user["role"]
        )
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="AUTHORIZATION DENIED: Invalid credentials, clearance level, or passkey mismatch"
    )

@app.get("/api/cases")
def get_cases(db: Session = Depends(get_db)):
    # Auto-seed if empty
    seed_database(db)
    
    # Pre-load lookups for fast resolving
    units = {u.UnitID: u.UnitName for u in db.query(models.Unit).all()}
    employees = {e.EmployeeID: e.FirstName for e in db.query(models.Employee).all()}
    
    cases = db.query(models.CaseMaster).all()
    result = []
    
    for c in cases:
        accused_data = []
        for acc in c.accused_list:
            accused_data.append({
                "AccusedMasterID": acc.AccusedMasterID,
                "AccusedName": acc.AccusedName,
                "AgeYear": acc.AgeYear,
                "Gender": acc.Gender,
                "PersonID": acc.PersonID,
                "PhoneNo": acc.PhoneNo,
                "RiskScore": {
                    "motivatedOffender": acc.MotivatedOffender,
                    "targetSuitability": acc.TargetSuitability,
                    "absenceOfGuardian": acc.AbsenceOfGuardian,
                    "overall": acc.RiskScoreOverall
                },
                "SocioDemographic": {
                    "age": acc.AgeYear,
                    "economicStressIndex": acc.SocioEconomicIndex,
                    "urbanizationDensity": acc.UrbanizationDensity,
                    "criminalHistoryCount": acc.CriminalHistoryCount
                },
                "ModusOperandi": acc.ModusOperandi,
                "IsMule": acc.IsMule,
                "IsKingpin": acc.IsKingpin
            })
            
        victims_data = []
        for vic in c.victims:
            victims_data.append({
                "VictimName": vic.VictimName,
                "AgeYear": vic.AgeYear,
                "Gender": vic.Gender,
                "VictimPolice": vic.VictimPolice
            })
            
        arrest_data = []
        arrest_records = db.query(models.ArrestSurrender).filter_by(CaseMasterID=c.CaseMasterID).all()
        for arr in arrest_records:
            arrest_data.append({
                "ArrestSurrenderID": arr.ArrestSurrenderID,
                "ArrestSurrenderDate": arr.ArrestSurrenderDate.strftime("%Y-%m-%d") if arr.ArrestSurrenderDate else "",
                "Location": units.get(arr.PoliceStationID, "Unknown Location"),
                "IO": employees.get(arr.IOID, "Unknown Officer"),
                "Status": "Arrested" if arr.ArrestSurrenderTypeID == 1 else "Surrendered" if arr.ArrestSurrenderTypeID == 2 else "Unknown",
                "IsAccused": bool(arr.IsAccused)
            })
            
        result.append({
            "CaseMasterID": c.CaseMasterID,
            "CrimeNo": c.CrimeNo,
            "CaseNo": c.CaseNo,
            "CrimeRegisteredDate": c.CrimeRegisteredDate.isoformat(),
            "IncidentFromDate": c.IncidentFromDate.isoformat() if c.IncidentFromDate else None,
            "latitude": c.latitude,
            "longitude": c.longitude,
            "PoliceStation": c.PoliceStation,
            "CrimeCategory": c.CrimeCategory,
            "GravityOffence": c.GravityOffence,
            "CrimeMajorHead": c.CrimeMajorHead,
            "CrimeMinorHead": c.CrimeMinorHead,
            "BriefFacts": c.BriefFacts,
            "BriefFactsKannada": c.BriefFactsKannada,
            "CaseStatus": c.CaseStatus,
            "Complainant": {
                "ComplainantName": c.complainants[0].ComplainantName if c.complainants else "Unknown",
                "AgeYear": c.complainants[0].AgeYear if c.complainants else 0,
                "Occupation": c.complainants[0].Occupation if c.complainants else "Unspecified",
                "Gender": c.complainants[0].Gender if c.complainants else "Male"
            } if c.complainants else None,
            "Victims": victims_data,
            "Accused": accused_data,
            "ArrestSurrender": arrest_data,
            "Chargesheet": {
                "CSID": c.chargesheet.CSID,
                "csdate": c.chargesheet.csdate.isoformat(),
                "cstype": c.chargesheet.cstype,
                "IO": c.chargesheet.IO
            } if c.chargesheet else None
        })
        
    return result

@app.post("/api/chat", response_model=ChatResponse)
def handle_chat_query(request: ChatRequest):
    query = request.query.lower()
    lang = request.language
    
    is_scenario_1 = "koramangala" in query or "atm" in query or "skimming" in query or "rajesh" in query or "vikram" in query
    is_scenario_2 = "money" in query or "trail" in query or "shell" in query or "crypto" in query or "sanjay" in query or "priyadh" in query or "apex" in query or "apexx" in query
    is_scenario_3 = "jayanagar" in query or "repeat" in query or "munna" in query or "burglary" in query or "housebreaking" in query
    
    if lang == 'EN':
        if is_scenario_1:
            return ChatResponse(
                text="Analyzing Koramangala ATM Fraud Syndicate: Skimming detected in Koramangala. Accused Rajesh Kumar (A1) arrested at site [FIR: 104430006202600001]. Linked to Swift vehicle owned by Vikram Hegde (A2), syndicate Kingpin. Refer to [FIR: 104430006202600001] & [FIR: 104430006202600002] for details.",
                citations=["104430006202600001", "104430006202600002"]
            )
        elif is_scenario_2:
            return ChatResponse(
                text="Tracing Crypto Layering Trail: INR 15,00,000 routed through shell companies (Apex Shell, Global Trade, Skyline) to a Seychelles offshore account in [FIR: 104430006202600010]. Sanjay Dutt (A4) is flagged as coordinates mastermind.",
                citations=["104430006202600010"]
            )
        elif is_scenario_3:
            return ChatResponse(
                text="Evaluating Jayanagar Serial Break-ins: Locked houses targeted on weekends with cut power grids in [FIR: 104430006202600020] & [FIR: 104430006202600021]. Munna Bhai (A7) is primary motivated offender (95% score).",
                citations=["104430006202600020", "104430006202600021"]
            )
        else:
            return ChatResponse(
                text="KAVACH AI Engine: Query received. Query keyword search returned zero matching records. Search for 'Koramangala skimmers' or 'Sanjay shell account' to trigger graph trails.",
                citations=[]
            )
    else: # Kannada Responses
        if is_scenario_1:
            return ChatResponse(
                text="ಕೋರಮಂಗಲ ಎಟಿಎಂ ದರೋಡೆ ಜಾಲ: ರಾಜೇಶ್ ಕುಮಾರ್ (A1) ಸ್ಕಿಮ್ಮರ್ ಸಾಧನಗಳೊಂದಿಗೆ [FIR: 104430006202600001] ರಲ್ಲಿ ಬಂಧಿಸಲಾಗಿದೆ. ವಿಕ್ರಮ್ ಹೆಗಡೆ (A2) ಇದರ ರೂವಾರಿಯಾಗಿದ್ದಾನೆ.",
                citations=["104430006202600001"]
            )
        elif is_scenario_2:
            return ChatResponse(
                text="ಸೈಬರ್ ನೋಂದಣಿ ವಂಚನೆ ಮತ್ತು ಶಂಕಾಸ್ಪದ ವರ್ಗಾವಣೆ: [FIR: 104430006202600010] ರಲ್ಲಿ 15,00,000 ರೂ.ಗಳನ್ನು ಶೆಲ್ ಕಂಪನಿಗಳ ಮೂಲಕ ಸೆಶೆಲ್ಸ್ ಖಾತೆಗೆ ಸಾಗಿಸಲಾಗಿದೆ. ಸಂಜಯ್ ದತ್ (A4) ನೇತೃತ್ವ ವಹಿಸಿದ್ದಾನೆ.",
                citations=["104430006202600010"]
            )
        elif is_scenario_3:
            return ChatResponse(
                text="ಜಯನಗರ ಕಳ್ಳತನ ತನಿಖೆ: ವಾರಾಂತ್ಯದಲ್ಲಿ ಬೀಗ ಹಾಕಿದ ಮನೆಗಳ ಪವರ್ ಕಟ್ ಮಾಡಿ ನುಗ್ಗಿರುವ ಪ್ರಕರಣಗಳು [FIR: 104430006202600020] ದಾಖಲಾಗಿದೆ. ಮುನ್ನಾ ಭಾಯ್ (A7) ಸದ್ಯ ತಲೆಮರೆಸಿಕೊಂಡಿದ್ದಾನೆ.",
                citations=["104430006202600020"]
            )
        else:
            return ChatResponse(
                text="ಮಾಹಿತಿ ಕೇಂದ್ರ: ಯಾವುದೇ ಮಾಹಿತಿ ದೊರೆತಿಲ್ಲ. 'ಕೋರಮಂಗಲ ಎಟಿಎಂ' ಅಥವಾ 'ಜಯನಗರ ಕಳ್ಳತನ' ಎಂದು ಕೇಳಿ.",
                citations=[]
            )

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
