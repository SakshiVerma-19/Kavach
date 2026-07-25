# backend/import_excel.py
import sys
import os
from datetime import datetime
from sqlalchemy.orm import Session

# Add the backend directory to path if run from elsewhere
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal, Base, engine
import models

def parse_date(date_val):
    if not date_val or str(date_val).lower() == 'nan':
        return None
    if isinstance(date_val, datetime):
        return date_val
    try:
        return datetime.fromisoformat(str(date_val).replace('Z', ''))
    except Exception:
        pass
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d", "%d/%m/%Y %H:%M", "%d/%m/%Y", "%m/%d/%Y"):
        try:
            return datetime.strptime(str(date_val), fmt)
        except ValueError:
            continue
    return None

def import_from_dataframe(df, db: Session):
    """
    Expects DataFrame columns:
    - CrimeNo, CaseNo, CrimeRegisteredDate, IncidentFromDate, Latitude, Longitude, 
      PoliceStation, CrimeCategory, GravityOffence, CrimeMajorHead, CrimeMinorHead, 
      BriefFacts, BriefFactsKannada, CaseStatus,
      ComplainantName, ComplainantAge, ComplainantOccupation, ComplainantGender,
      AccusedName, AccusedAge, AccusedGender, AccusedPersonID, AccusedPhone, AccusedRiskScore
    """
    cases_imported = 0
    for idx, row in df.iterrows():
        crime_no = str(row.get('CrimeNo', '')).strip()
        if not crime_no or crime_no.lower() == 'nan':
            continue
            
        # Check if case already exists
        existing_case = db.query(models.CaseMaster).filter_by(CrimeNo=crime_no).first()
        if existing_case:
            print(f"Skipping existing case: {crime_no}")
            continue

        registered_date = parse_date(row.get('CrimeRegisteredDate')) or datetime.now()
        incident_date = parse_date(row.get('IncidentFromDate'))

        # 1. Create CaseMaster
        case = models.CaseMaster(
            CrimeNo=crime_no,
            CaseNo=str(row.get('CaseNo', crime_no[-9:])).strip(),
            CrimeRegisteredDate=registered_date,
            IncidentFromDate=incident_date,
            latitude=float(row.get('Latitude', 12.95)),
            longitude=float(row.get('Longitude', 77.64)),
            PoliceStation=str(row.get('PoliceStation', 'Unknown PS')).strip(),
            CrimeCategory=str(row.get('CrimeCategory', 'FIR')).strip(),
            GravityOffence=str(row.get('GravityOffence', 'Non-Heinous')).strip(),
            CrimeMajorHead=str(row.get('CrimeMajorHead', 'Unspecified')).strip(),
            CrimeMinorHead=str(row.get('CrimeMinorHead', 'Unspecified')).strip(),
            BriefFacts=str(row.get('BriefFacts', '')).strip(),
            BriefFactsKannada=str(row.get('BriefFactsKannada', '')).strip(),
            CaseStatus=str(row.get('CaseStatus', 'Under Investigation')).strip()
        )
        db.add(case)
        db.commit() # Commit to generate CaseMasterID

        # 2. Add Complainant
        comp_name = str(row.get('ComplainantName', '')).strip()
        if comp_name and comp_name.lower() != 'nan':
            complainant = models.ComplainantDetails(
                CaseMasterID=case.CaseMasterID,
                ComplainantName=comp_name,
                AgeYear=int(row.get('ComplainantAge', 35)) if str(row.get('ComplainantAge')).isdigit() else 35,
                Occupation=str(row.get('ComplainantOccupation', 'Private Sector')).strip(),
                Gender=str(row.get('ComplainantGender', 'Male')).strip()
            )
            db.add(complainant)
            # Add as victim by default
            victim = models.Victim(
                CaseMasterID=case.CaseMasterID,
                VictimName=comp_name,
                AgeYear=int(row.get('ComplainantAge', 35)) if str(row.get('ComplainantAge')).isdigit() else 35,
                Gender=str(row.get('ComplainantGender', 'Male')).strip()
            )
            db.add(victim)

        # 3. Add Accused
        acc_name = str(row.get('AccusedName', '')).strip()
        if acc_name and acc_name.lower() != 'nan':
            risk_score = int(row.get('AccusedRiskScore', 50)) if str(row.get('AccusedRiskScore')).isdigit() else 50
            accused = models.Accused(
                CaseMasterID=case.CaseMasterID,
                AccusedName=acc_name,
                AgeYear=int(row.get('AccusedAge', 30)) if str(row.get('AccusedAge')).isdigit() else 30,
                Gender=str(row.get('AccusedGender', 'Male')).strip(),
                PersonID=str(row.get('AccusedPersonID', f"A_{idx}")).strip(),
                PhoneNo=str(row.get('AccusedPhone', '')).strip(),
                RiskScoreOverall=risk_score,
                MotivatedOffender=risk_score,
                TargetSuitability=risk_score,
                AbsenceOfGuardian=risk_score,
                SocioEconomicIndex=50,
                UrbanizationDensity=50,
                CriminalHistoryCount=0,
                ModusOperandi=str(row.get('CrimeMinorHead', 'Unspecified')).strip()
            )
            db.add(accused)

        db.commit()
        cases_imported += 1
    
    print(f"Successfully imported {cases_imported} new case records.")

def main():
    if len(sys.argv) < 2:
        print("Usage: python import_excel.py <path_to_excel_or_csv_file>")
        sys.exit(1)

    filepath = sys.argv[1]
    if not os.path.exists(filepath):
        print(f"Error: File not found: {filepath}")
        sys.exit(1)

    # Make sure DB schema is created
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Determine file type
        ext = os.path.splitext(filepath)[1].lower()
        if ext in ('.xlsx', '.xls'):
            print("Installing/Loading pandas & openpyxl...")
            try:
                import pandas as pd
            except ImportError:
                print("Pandas/Openpyxl is required to read Excel sheets. Installing...")
                import subprocess
                subprocess.check_call([sys.executable, "-m", "pip", "install", "pandas", "openpyxl"])
                import pandas as pd
            
            df = pd.read_excel(filepath)
            print(f"Loaded Excel sheet with {len(df)} rows.")
            import_from_dataframe(df, db)

        elif ext == '.csv':
            import csv
            print("Reading CSV file...")
            rows = []
            with open(filepath, mode='r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for r in reader:
                    rows.append(r)
            print(f"Loaded CSV file with {len(rows)} rows.")
            
            # Helper to wrap dictionaries as standard row objects
            class DictRowWrapper:
                def __init__(self, data):
                    self.data = data
                def get(self, key, default=None):
                    val = self.data.get(key, default)
                    return val if val is not None else default
            
            class DFWrapper:
                def __init__(self, list_of_dicts):
                    self.rows = list_of_dicts
                def iterrows(self):
                    for idx, row in enumerate(self.rows):
                        yield idx, DictRowWrapper(row)
            
            import_from_dataframe(DFWrapper(rows), db)
        else:
            print("Unsupported file format. Please provide a .xlsx, .xls, or .csv file.")
    except Exception as e:
        print(f"Import failed due to error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == '__main__':
    main()
