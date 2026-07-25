# backend/import_all_sheets.py
import sys
import os
import math
import random
from datetime import datetime
import pandas as pd
from sqlalchemy.orm import Session

# Add the backend directory to path if run from elsewhere
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal, Base, engine
import models

def parse_date(date_val):
    if pd.isna(date_val) or not date_val or str(date_val).lower() == 'nan':
        return None
    if isinstance(date_val, datetime):
        return date_val
    try:
        return pd.to_datetime(date_val).to_pydatetime()
    except Exception:
        pass
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d", "%d/%m/%Y %H:%M", "%d/%m/%Y", "%m/%d/%Y"):
        try:
            return datetime.strptime(str(date_val), fmt)
        except ValueError:
            continue
    return None

def clean_val(val, default=None):
    if pd.isna(val) or str(val).lower() == 'nan':
        return default
    return val

def import_excel_data(filepath, db: Session):
    print("Re-creating all database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    print("Database tables re-created successfully.")

    xls = pd.ExcelFile(filepath)
    sheets = xls.sheet_names
    print(f"Excel workbook loaded. Sheets found: {sheets}")

    # Helper function to read a sheet
    def read_sheet(name):
        return pd.read_excel(xls, name)

    # 1. State
    print("Importing State...")
    df_state = read_sheet("State")
    for _, row in df_state.iterrows():
        state = models.State(
            StateID=int(row["StateID"]),
            StateName=clean_val(row["StateName"]),
            NationalityID=int(row["NationalityID"]) if not pd.isna(row["NationalityID"]) else None,
            Active=int(row["Active"]) if not pd.isna(row["Active"]) else 1
        )
        db.add(state)
    db.commit()

    # 2. District
    print("Importing District...")
    df_dist = read_sheet("District")
    for _, row in df_dist.iterrows():
        dist = models.District(
            DistrictID=int(row["DistrictID"]),
            DistrictName=clean_val(row["DistrictName"]),
            StateID=int(row["StateID"]),
            Active=int(row["Active"]) if not pd.isna(row["Active"]) else 1
        )
        db.add(dist)
    db.commit()

    # 3. UnitType
    print("Importing UnitType...")
    df_ut = read_sheet("UnitType")
    for _, row in df_ut.iterrows():
        ut = models.UnitType(
            UnitTypeID=int(row["UnitTypeID"]),
            UnitTypeName=clean_val(row["UnitTypeName"]),
            CityDistState=clean_val(row["CityDistState"]),
            Hierarchy=int(row["Hierarchy"]) if not pd.isna(row["Hierarchy"]) else None,
            Active=int(row["Active"]) if not pd.isna(row["Active"]) else 1
        )
        db.add(ut)
    db.commit()

    # 4. Unit
    print("Importing Unit...")
    df_unit = read_sheet("Unit")
    for _, row in df_unit.iterrows():
        parent = row["ParentUnit"]
        parent_val = float(parent) if not pd.isna(parent) and str(parent).lower() != 'nan' else None
        unit = models.Unit(
            UnitID=int(row["UnitID"]),
            UnitName=clean_val(row["UnitName"]),
            TypeID=int(row["TypeID"]) if not pd.isna(row["TypeID"]) else None,
            ParentUnit=parent_val,
            NationalityID=int(row["NationalityID"]) if not pd.isna(row["NationalityID"]) else None,
            StateID=int(row["StateID"]) if not pd.isna(row["StateID"]) else None,
            DistrictID=int(row["DistrictID"]) if not pd.isna(row["DistrictID"]) else None,
            Active=int(row["Active"]) if not pd.isna(row["Active"]) else 1
        )
        db.add(unit)
    db.commit()

    # 5. Rank
    print("Importing Rank...")
    df_rank = read_sheet("Rank")
    for _, row in df_rank.iterrows():
        rank = models.Rank(
            RankID=int(row["RankID"]),
            RankName=clean_val(row["RankName"]),
            Hierarchy=int(row["Hierarchy"]) if not pd.isna(row["Hierarchy"]) else None,
            Active=int(row["Active"]) if not pd.isna(row["Active"]) else 1
        )
        db.add(rank)
    db.commit()

    # 6. Designation
    print("Importing Designation...")
    df_desig = read_sheet("Designation")
    for _, row in df_desig.iterrows():
        desig = models.Designation(
            DesignationID=int(row["DesignationID"]),
            DesignationName=clean_val(row["DesignationName"]),
            Active=int(row["Active"]) if not pd.isna(row["Active"]) else 1,
            SortOrder=int(row["SortOrder"]) if not pd.isna(row["SortOrder"]) else None
        )
        db.add(desig)
    db.commit()

    # 7. Employee
    print("Importing Employee...")
    df_emp = read_sheet("Employee")
    for _, row in df_emp.iterrows():
        emp = models.Employee(
            EmployeeID=int(row["EmployeeID"]),
            DistrictID=int(row["DistrictID"]) if not pd.isna(row["DistrictID"]) else None,
            UnitID=int(row["UnitID"]) if not pd.isna(row["UnitID"]) else None,
            RankID=int(row["RankID"]) if not pd.isna(row["RankID"]) else None,
            DesignationID=int(row["DesignationID"]) if not pd.isna(row["DesignationID"]) else None,
            KGID=clean_val(row["KGID"]),
            FirstName=clean_val(row["FirstName"]),
            EmployeeDOB=parse_date(row["EmployeeDOB"]),
            GenderID=int(row["GenderID"]) if not pd.isna(row["GenderID"]) else None,
            BloodGroupID=int(row["BloodGroupID"]) if not pd.isna(row["BloodGroupID"]) else None,
            PhysicallyChallenged=int(row["PhysicallyChallenged"]) if not pd.isna(row["PhysicallyChallenged"]) else 0,
            AppointmentDate=parse_date(row["AppointmentDate"])
        )
        db.add(emp)
    db.commit()

    # 8. CaseCategory
    print("Importing CaseCategory...")
    df_cc = read_sheet("CaseCategory")
    for _, row in df_cc.iterrows():
        cc = models.CaseCategory(
            CaseCategoryID=int(row["CaseCategoryID"]),
            LookupValue=clean_val(row["LookupValue"])
        )
        db.add(cc)
    db.commit()

    # 9. GravityOffence
    print("Importing GravityOffence...")
    df_go = read_sheet("GravityOffence")
    for _, row in df_go.iterrows():
        go = models.GravityOffence(
            GravityOffenceID=int(row["GravityOffenceID"]),
            LookupValue=clean_val(row["LookupValue"])
        )
        db.add(go)
    db.commit()

    # 10. CrimeHead
    print("Importing CrimeHead...")
    df_ch = read_sheet("CrimeHead")
    for _, row in df_ch.iterrows():
        ch = models.CrimeHead(
            CrimeHeadID=int(row["CrimeHeadID"]),
            CrimeGroupName=clean_val(row["CrimeGroupName"]),
            Active=int(row["Active"]) if not pd.isna(row["Active"]) else 1
        )
        db.add(ch)
    db.commit()

    # 11. CrimeSubHead
    print("Importing CrimeSubHead...")
    df_csh = read_sheet("CrimeSubHead")
    for _, row in df_csh.iterrows():
        csh = models.CrimeSubHead(
            CrimeSubHeadID=int(row["CrimeSubHeadID"]),
            CrimeHeadID=int(row["CrimeHeadID"]),
            CrimeHeadName=clean_val(row["CrimeHeadName"]),
            SeqID=int(row["SeqID"]) if not pd.isna(row["SeqID"]) else None
        )
        db.add(csh)
    db.commit()

    # 12. CaseStatusMaster
    print("Importing CaseStatusMaster...")
    df_csm = read_sheet("CaseStatusMaster")
    for _, row in df_csm.iterrows():
        csm = models.CaseStatusMaster(
            CaseStatusID=int(row["CaseStatusID"]),
            CaseStatusName=clean_val(row["CaseStatusName"])
        )
        db.add(csm)
    db.commit()

    # 13. Court
    print("Importing Court...")
    df_court = read_sheet("Court")
    for _, row in df_court.iterrows():
        court = models.Court(
            CourtID=int(row["CourtID"]),
            CourtName=clean_val(row["CourtName"]),
            DistrictID=int(row["DistrictID"]) if not pd.isna(row["DistrictID"]) else None,
            StateID=int(row["StateID"]) if not pd.isna(row["StateID"]) else None,
            Active=int(row["Active"]) if not pd.isna(row["Active"]) else 1
        )
        db.add(court)
    db.commit()

    # 14. CasteMaster
    print("Importing CasteMaster...")
    df_caste = read_sheet("CasteMaster")
    for _, row in df_caste.iterrows():
        caste = models.CasteMaster(
            caste_master_id=int(row["caste_master_id"]),
            caste_master_name=clean_val(row["caste_master_name"])
        )
        db.add(caste)
    db.commit()

    # 15. ReligionMaster
    print("Importing ReligionMaster...")
    df_rel = read_sheet("ReligionMaster")
    for _, row in df_rel.iterrows():
        rel = models.ReligionMaster(
            ReligionID=int(row["ReligionID"]),
            ReligionName=clean_val(row["ReligionName"])
        )
        db.add(rel)
    db.commit()

    # 16. OccupationMaster
    print("Importing OccupationMaster...")
    df_occ = read_sheet("OccupationMaster")
    for _, row in df_occ.iterrows():
        occ = models.OccupationMaster(
            OccupationID=int(row["OccupationID"]),
            OccupationName=clean_val(row["OccupationName"])
        )
        db.add(occ)
    db.commit()

    # 17. Act
    print("Importing Act...")
    df_act = read_sheet("Act")
    for _, row in df_act.iterrows():
        act = models.Act(
            ActCode=clean_val(row["ActCode"]),
            ActDescription=clean_val(row["ActDescription"]),
            ShortName=clean_val(row["ShortName"]),
            Active=int(row["Active"]) if not pd.isna(row["Active"]) else 1
        )
        db.add(act)
    db.commit()

    # 18. Section
    print("Importing Section...")
    df_sec = read_sheet("Section")
    for _, row in df_sec.iterrows():
        sec = models.Section(
            ActCode=clean_val(row["ActCode"]),
            SectionCode=int(row["SectionCode"]),
            SectionDescription=clean_val(row["SectionDescription"]),
            Active=int(row["Active"]) if not pd.isna(row["Active"]) else 1
        )
        db.add(sec)
    db.commit()

    # 19. CrimeHeadActSection
    print("Importing CrimeHeadActSection...")
    df_chas = read_sheet("CrimeHeadActSection")
    for _, row in df_chas.iterrows():
        chas = models.CrimeHeadActSection(
            CrimeHeadID=int(row["CrimeHeadID"]),
            ActCode=clean_val(row["ActCode"]),
            SectionCode=int(row["SectionCode"])
        )
        db.add(chas)
    db.commit()

    # Prepare lookup dictionaries for compatibility fields
    units = {u.UnitID: u.UnitName for u in db.query(models.Unit).all()}
    categories = {c.CaseCategoryID: c.LookupValue for c in db.query(models.CaseCategory).all()}
    gravities = {g.GravityOffenceID: g.LookupValue for g in db.query(models.GravityOffence).all()}
    crime_heads = {ch.CrimeHeadID: ch.CrimeGroupName for ch in db.query(models.CrimeHead).all()}
    crime_subheads = {csh.CrimeSubHeadID: csh.CrimeHeadName for csh in db.query(models.CrimeSubHead).all()}
    case_statuses = {cs.CaseStatusID: cs.CaseStatusName for cs in db.query(models.CaseStatusMaster).all()}
    occupations = {o.OccupationID: o.OccupationName for o in db.query(models.OccupationMaster).all()}
    religions = {r.ReligionID: r.ReligionName for r in db.query(models.ReligionMaster).all()}
    castes = {c.caste_master_id: c.caste_master_name for c in db.query(models.CasteMaster).all()}
    employees = {e.EmployeeID: e.FirstName for e in db.query(models.Employee).all()}

    # 20. CaseMaster
    print("Importing CaseMaster...")
    df_cm = read_sheet("CaseMaster")
    for _, row in df_cm.iterrows():
        cm_id = int(row["CaseMasterID"])
        crime_no = str(row["CrimeNo"]).strip()
        case_no = str(row["CaseNo"]).strip()

        # Resolve compatibility fields
        ps_id = int(row["PoliceStationID"]) if not pd.isna(row["PoliceStationID"]) else None
        cc_id = int(row["CaseCategoryID"]) if not pd.isna(row["CaseCategoryID"]) else None
        go_id = int(row["GravityOffenceID"]) if not pd.isna(row["GravityOffenceID"]) else None
        ch_id = int(row["CrimeMajorHeadID"]) if not pd.isna(row["CrimeMajorHeadID"]) else None
        csh_id = int(row["CrimeMinorHeadID"]) if not pd.isna(row["CrimeMinorHeadID"]) else None
        cs_id = int(row["CaseStatusID"]) if not pd.isna(row["CaseStatusID"]) else None

        ps_name = units.get(ps_id, "Unknown PS")
        cc_name = categories.get(cc_id, "FIR")
        go_name = gravities.get(go_id, "Non-Heinous")
        ch_name = crime_heads.get(ch_id, "Unspecified")
        csh_name = crime_subheads.get(csh_id, "Unspecified")
        cs_name = case_statuses.get(cs_id, "Under Investigation")

        cm = models.CaseMaster(
            CaseMasterID=cm_id,
            CrimeNo=crime_no,
            CaseNo=case_no,
            CrimeRegisteredDate=parse_date(row["CrimeRegisteredDate"]),
            PolicePersonID=int(row["PolicePersonID"]) if not pd.isna(row["PolicePersonID"]) else None,
            PoliceStationID=ps_id,
            CaseCategoryID=cc_id,
            GravityOffenceID=go_id,
            CrimeMajorHeadID=ch_id,
            CrimeMinorHeadID=csh_id,
            CaseStatusID=cs_id,
            CourtID=int(row["CourtID"]) if not pd.isna(row["CourtID"]) else None,
            IncidentFromDate=parse_date(row["IncidentFromDate"]),
            IncidentToDate=parse_date(row["IncidentToDate"]),
            InfoReceivedPSDate=parse_date(row["InfoReceivedPSDate"]),
            latitude=float(row["latitude"]) if not pd.isna(row["latitude"]) else None,
            longitude=float(row["longitude"]) if not pd.isna(row["longitude"]) else None,
            BriefFacts=clean_val(row["BriefFacts"]),
            BriefFactsKannada="", # Empty by default

            # Compatibility fields
            PoliceStation=ps_name,
            CrimeCategory=cc_name,
            GravityOffence=go_name,
            CrimeMajorHead=ch_name,
            CrimeMinorHead=csh_name,
            CaseStatus=cs_name
        )
        db.add(cm)
    db.commit()

    # 21. ComplainantDetails
    print("Importing ComplainantDetails...")
    df_cd = read_sheet("ComplainantDetails")
    for _, row in df_cd.iterrows():
        occ_id = int(row["OccupationID"]) if not pd.isna(row["OccupationID"]) else None
        rel_id = int(row["ReligionID"]) if not pd.isna(row["ReligionID"]) else None
        caste_id = int(row["CasteID"]) if not pd.isna(row["CasteID"]) else None
        gender_id = int(row["GenderID"]) if not pd.isna(row["GenderID"]) else None

        occ_name = occupations.get(occ_id, "Unspecified")
        rel_name = religions.get(rel_id, "Unspecified")
        caste_name = castes.get(caste_id, "Unspecified")
        gender_name = "Male" if gender_id == 1 else "Female" if gender_id == 2 else "Other"

        cd = models.ComplainantDetails(
            ComplainantID=int(row["ComplainantID"]),
            CaseMasterID=int(row["CaseMasterID"]),
            ComplainantName=clean_val(row["ComplainantName"]),
            AgeYear=int(row["AgeYear"]) if not pd.isna(row["AgeYear"]) else None,
            OccupationID=occ_id,
            ReligionID=rel_id,
            CasteID=caste_id,
            GenderID=gender_id,

            # Compatibility fields
            Occupation=occ_name,
            Religion=rel_name,
            Caste=caste_name,
            Gender=gender_name
        )
        db.add(cd)
    db.commit()

    # 22. ActSectionAssociation
    print("Importing ActSectionAssociation...")
    df_asa = read_sheet("ActSectionAssociation")
    for _, row in df_asa.iterrows():
        asa = models.ActSectionAssociation(
            CaseMasterID=int(row["CaseMasterID"]),
            ActID=clean_val(row["ActID"]),
            SectionID=int(row["SectionID"]),
            ActOrderID=int(row["ActOrderID"]) if not pd.isna(row["ActOrderID"]) else None,
            SectionOrderID=int(row["SectionOrderID"]) if not pd.isna(row["SectionOrderID"]) else None
        )
        db.add(asa)
    db.commit()

    # 23. Victim
    print("Importing Victim...")
    df_vic = read_sheet("Victim")
    for _, row in df_vic.iterrows():
        g_id = clean_val(row["GenderID"], "M")
        gender_name = "Male" if g_id == 'M' else "Female" if g_id == 'F' else "Other"
        vic = models.Victim(
            VictimMasterID=int(row["VictimMasterID"]),
            CaseMasterID=int(row["CaseMasterID"]),
            VictimName=clean_val(row["VictimName"]),
            AgeYear=int(row["AgeYear"]) if not pd.isna(row["AgeYear"]) else None,
            GenderID=g_id,
            VictimPolice=bool(row["VictimPolice"]) if not pd.isna(row["VictimPolice"]) else False,

            # Compatibility field
            Gender=gender_name
        )
        db.add(vic)
    db.commit()

    # 24. Accused
    print("Importing Accused...")
    df_acc = read_sheet("Accused")
    
    # Consistent randomized seed so multiple imports produce the same results
    random.seed(42)
    
    for _, row in df_acc.iterrows():
        acc_id = int(row["AccusedMasterID"])
        g_id = clean_val(row["GenderID"], "M")
        gender_name = "Male" if g_id == 'M' else "Female" if g_id == 'F' else "Other"
        
        # Synthesize compatibility details
        phone = f"+91 9{random.randint(100000000, 999999999)}"
        risk_overall = random.randint(30, 95)
        motivated = min(risk_overall + random.randint(-10, 10), 100)
        suitability = min(risk_overall + random.randint(-15, 15), 100)
        absence = min(risk_overall + random.randint(-10, 20), 100)
        socio_eco = random.randint(20, 90)
        urban_density = random.randint(40, 95)
        hist_count = random.choice([0, 0, 0, 1, 2, 3, 5, 8, 12])
        is_mule = random.choice([False, False, False, False, True]) if risk_overall > 50 else False
        is_kingpin = random.choice([False, False, False, False, True]) if (risk_overall > 80 and not is_mule) else False
        
        mo_choices = [
            "ATM Card Skimming. Withdraws cash late-night using cloned cards.",
            "Phishing and online identity theft. Obtains banking credentials via SMS links.",
            "Vehicle Theft. Steals motorcycles parked in unsupervised areas using duplicate keys.",
            "Chain Snatching. Targets lone pedestrians on high-speed motorbikes.",
            "Housebreaking by Night. Cuts power cables, disables alarms, breaks rear door locks.",
            "Assault and Public Brawl. Involved in gang-related territorial violence."
        ]
        modus = random.choice(mo_choices)

        acc = models.Accused(
            AccusedMasterID=acc_id,
            CaseMasterID=int(row["CaseMasterID"]),
            AccusedName=clean_val(row["AccusedName"]),
            AgeYear=int(row["AgeYear"]) if not pd.isna(row["AgeYear"]) else None,
            GenderID=g_id,
            PersonID=clean_val(row["PersonID"]),

            # Compatibility fields
            Gender=gender_name,
            PhoneNo=phone,
            RiskScoreOverall=risk_overall,
            MotivatedOffender=motivated,
            TargetSuitability=suitability,
            AbsenceOfGuardian=absence,
            SocioEconomicIndex=socio_eco,
            UrbanizationDensity=urban_density,
            CriminalHistoryCount=hist_count,
            ModusOperandi=modus,
            IsMule=is_mule,
            IsKingpin=is_kingpin
        )
        db.add(acc)
    db.commit()

    # 25. ArrestSurrender
    print("Importing ArrestSurrender...")
    df_as = read_sheet("ArrestSurrender")
    for _, row in df_as.iterrows():
        as_obj = models.ArrestSurrender(
            ArrestSurrenderID=int(row["ArrestSurrenderID"]),
            CaseMasterID=int(row["CaseMasterID"]),
            ArrestSurrenderTypeID=int(row["ArrestSurrenderTypeID"]) if not pd.isna(row["ArrestSurrenderTypeID"]) else None,
            ArrestSurrenderDate=parse_date(row["ArrestSurrenderDate"]),
            ArrestSurrenderStateId=int(row["ArrestSurrenderStateId"]) if not pd.isna(row["ArrestSurrenderStateId"]) else None,
            ArrestSurrenderDistrictId=int(row["ArrestSurrenderDistrictId"]) if not pd.isna(row["ArrestSurrenderDistrictId"]) else None,
            PoliceStationID=int(row["PoliceStationID"]) if not pd.isna(row["PoliceStationID"]) else None,
            IOID=int(row["IOID"]) if not pd.isna(row["IOID"]) else None,
            CourtID=int(row["CourtID"]) if not pd.isna(row["CourtID"]) else None,
            AccusedMasterID=int(row["AccusedMasterID"]) if not pd.isna(row["AccusedMasterID"]) else None,
            IsAccused=int(row["IsAccused"]) if not pd.isna(row["IsAccused"]) else 0,
            IsComplainantAccused=int(row["IsComplainantAccused"]) if not pd.isna(row["IsComplainantAccused"]) else 0
        )
        db.add(as_obj)
    db.commit()

    # 26. ChargesheetDetails
    print("Importing ChargesheetDetails...")
    df_csd = read_sheet("ChargesheetDetails")
    for _, row in df_csd.iterrows():
        pp_id = int(row["PolicePersonID"]) if not pd.isna(row["PolicePersonID"]) else None
        io_name = employees.get(pp_id, "Unknown Officer")
        cstype_map = {"A": "Chargesheet", "B": "False Case", "C": "Undetected"}
        cstype_code = clean_val(row["cstype"], "A")
        cstype_full = cstype_map.get(cstype_code, "Chargesheet")

        cs = models.ChargesheetDetails(
            CSID=int(row["CSID"]),
            CaseMasterID=int(row["CaseMasterID"]),
            csdate=parse_date(row["csdate"]),
            cstype=cstype_full,
            PolicePersonID=pp_id,

            # Compatibility field
            IO=io_name
        )
        db.add(cs)
    db.commit()

    print("All sheets imported successfully!")

def main():
    filepath = r"E:\Projects\Datathon\dataset\police_synthetic_data.xlsx"
    if not os.path.exists(filepath):
        print(f"Error: Excel file not found at {filepath}")
        sys.exit(1)

    db = SessionLocal()
    try:
        import_excel_data(filepath, db)
    except Exception as e:
        print(f"Import failed with error: {e}")
        db.rollback()
        raise e
    finally:
        db.close()

if __name__ == '__main__':
    main()
