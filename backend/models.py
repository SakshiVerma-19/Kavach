# backend/models.py
from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base

class State(Base):
    __tablename__ = "State"
    StateID = Column(Integer, primary_key=True)
    StateName = Column(String(100))
    NationalityID = Column(Integer)
    Active = Column(Integer)

class District(Base):
    __tablename__ = "District"
    DistrictID = Column(Integer, primary_key=True)
    DistrictName = Column(String(100))
    StateID = Column(Integer, ForeignKey("State.StateID"))
    Active = Column(Integer)

class UnitType(Base):
    __tablename__ = "UnitType"
    UnitTypeID = Column(Integer, primary_key=True)
    UnitTypeName = Column(String(100))
    CityDistState = Column(String(100))
    Hierarchy = Column(Integer)
    Active = Column(Integer)

class Unit(Base):
    __tablename__ = "Unit"
    UnitID = Column(Integer, primary_key=True)
    UnitName = Column(String(200))
    TypeID = Column(Integer, ForeignKey("UnitType.UnitTypeID"))
    ParentUnit = Column(Float, nullable=True)
    NationalityID = Column(Integer)
    StateID = Column(Integer, ForeignKey("State.StateID"))
    DistrictID = Column(Integer, ForeignKey("District.DistrictID"))
    Active = Column(Integer)

class Rank(Base):
    __tablename__ = "Rank"
    RankID = Column(Integer, primary_key=True)
    RankName = Column(String(100))
    Hierarchy = Column(Integer)
    Active = Column(Integer)

class Designation(Base):
    __tablename__ = "Designation"
    DesignationID = Column(Integer, primary_key=True)
    DesignationName = Column(String(100))
    Active = Column(Integer)
    SortOrder = Column(Integer)

class Employee(Base):
    __tablename__ = "Employee"
    EmployeeID = Column(Integer, primary_key=True)
    DistrictID = Column(Integer, ForeignKey("District.DistrictID"))
    UnitID = Column(Integer, ForeignKey("Unit.UnitID"))
    RankID = Column(Integer, ForeignKey("Rank.RankID"))
    DesignationID = Column(Integer, ForeignKey("Designation.DesignationID"))
    KGID = Column(String(50))
    FirstName = Column(String(100))
    EmployeeDOB = Column(DateTime)
    GenderID = Column(Integer)
    BloodGroupID = Column(Integer)
    PhysicallyChallenged = Column(Integer)
    AppointmentDate = Column(DateTime)

class CaseCategory(Base):
    __tablename__ = "CaseCategory"
    CaseCategoryID = Column(Integer, primary_key=True)
    LookupValue = Column(String(100))

class GravityOffence(Base):
    __tablename__ = "GravityOffence"
    GravityOffenceID = Column(Integer, primary_key=True)
    LookupValue = Column(String(100))

class CrimeHead(Base):
    __tablename__ = "CrimeHead"
    CrimeHeadID = Column(Integer, primary_key=True)
    CrimeGroupName = Column(String(200))
    Active = Column(Integer)

class CrimeSubHead(Base):
    __tablename__ = "CrimeSubHead"
    CrimeSubHeadID = Column(Integer, primary_key=True)
    CrimeHeadID = Column(Integer, ForeignKey("CrimeHead.CrimeHeadID"))
    CrimeHeadName = Column(String(200))
    SeqID = Column(Integer)

class CaseStatusMaster(Base):
    __tablename__ = "CaseStatusMaster"
    CaseStatusID = Column(Integer, primary_key=True)
    CaseStatusName = Column(String(100))

class Court(Base):
    __tablename__ = "Court"
    CourtID = Column(Integer, primary_key=True)
    CourtName = Column(String(200))
    DistrictID = Column(Integer, ForeignKey("District.DistrictID"))
    StateID = Column(Integer, ForeignKey("State.StateID"))
    Active = Column(Integer)

class CasteMaster(Base):
    __tablename__ = "CasteMaster"
    caste_master_id = Column(Integer, primary_key=True)
    caste_master_name = Column(String(100))

class ReligionMaster(Base):
    __tablename__ = "ReligionMaster"
    ReligionID = Column(Integer, primary_key=True)
    ReligionName = Column(String(100))

class OccupationMaster(Base):
    __tablename__ = "OccupationMaster"
    OccupationID = Column(Integer, primary_key=True)
    OccupationName = Column(String(100))

class CaseMaster(Base):
    __tablename__ = "CaseMaster"

    CaseMasterID = Column(Integer, primary_key=True, index=True)
    CrimeNo = Column(String(50), unique=True, index=True, nullable=False)
    CaseNo = Column(String(50), nullable=False)
    CrimeRegisteredDate = Column(DateTime, nullable=False)
    PolicePersonID = Column(Integer, ForeignKey("Employee.EmployeeID"))
    PoliceStationID = Column(Integer, ForeignKey("Unit.UnitID"))
    CaseCategoryID = Column(Integer, ForeignKey("CaseCategory.CaseCategoryID"))
    GravityOffenceID = Column(Integer, ForeignKey("GravityOffence.GravityOffenceID"))
    CrimeMajorHeadID = Column(Integer, ForeignKey("CrimeHead.CrimeHeadID"))
    CrimeMinorHeadID = Column(Integer, ForeignKey("CrimeSubHead.CrimeSubHeadID"))
    CaseStatusID = Column(Integer, ForeignKey("CaseStatusMaster.CaseStatusID"))
    CourtID = Column(Integer, ForeignKey("Court.CourtID"))
    IncidentFromDate = Column(DateTime)
    IncidentToDate = Column(DateTime)
    InfoReceivedPSDate = Column(DateTime)
    latitude = Column(Float)
    longitude = Column(Float)
    BriefFacts = Column(Text)
    BriefFactsKannada = Column(Text)

    # Compatibility fields for legacy queries (main.py etc.)
    PoliceStation = Column(String(100))
    CrimeCategory = Column(String(50))
    GravityOffence = Column(String(50))
    CrimeMajorHead = Column(String(100))
    CrimeMinorHead = Column(String(100))
    CaseStatus = Column(String(50))

    # Relationships
    complainants = relationship("ComplainantDetails", back_populates="case", cascade="all, delete-orphan")
    victims = relationship("Victim", back_populates="case", cascade="all, delete-orphan")
    accused_list = relationship("Accused", back_populates="case", cascade="all, delete-orphan")
    chargesheet = relationship("ChargesheetDetails", back_populates="case", uselist=False, cascade="all, delete-orphan")

class ComplainantDetails(Base):
    __tablename__ = "ComplainantDetails"

    ComplainantID = Column(Integer, primary_key=True)
    CaseMasterID = Column(Integer, ForeignKey("CaseMaster.CaseMasterID", ondelete="CASCADE"))
    ComplainantName = Column(String(150), nullable=False)
    AgeYear = Column(Integer)
    OccupationID = Column(Integer, ForeignKey("OccupationMaster.OccupationID"))
    ReligionID = Column(Integer, ForeignKey("ReligionMaster.ReligionID"))
    CasteID = Column(Integer, ForeignKey("CasteMaster.caste_master_id"))
    GenderID = Column(Integer)

    # Compatibility fields for legacy queries
    Occupation = Column(String(100))
    Religion = Column(String(50))
    Caste = Column(String(50))
    Gender = Column(String(20))

    case = relationship("CaseMaster", back_populates="complainants")

class Act(Base):
    __tablename__ = "Act"
    ActCode = Column(String(50), primary_key=True)
    ActDescription = Column(String(200))
    ShortName = Column(String(50))
    Active = Column(Integer)

class Section(Base):
    __tablename__ = "Section"
    ActCode = Column(String(50), ForeignKey("Act.ActCode"), primary_key=True)
    SectionCode = Column(Integer, primary_key=True)
    SectionDescription = Column(String(200))
    Active = Column(Integer)

class ActSectionAssociation(Base):
    __tablename__ = "ActSectionAssociation"
    CaseMasterID = Column(Integer, ForeignKey("CaseMaster.CaseMasterID"), primary_key=True)
    ActID = Column(String(50), ForeignKey("Act.ActCode"), primary_key=True)
    SectionID = Column(Integer, primary_key=True)
    ActOrderID = Column(Integer)
    SectionOrderID = Column(Integer)

class Victim(Base):
    __tablename__ = "Victim"

    VictimMasterID = Column(Integer, primary_key=True)
    CaseMasterID = Column(Integer, ForeignKey("CaseMaster.CaseMasterID", ondelete="CASCADE"))
    VictimName = Column(String(150), nullable=False)
    AgeYear = Column(Integer)
    GenderID = Column(String(20))
    VictimPolice = Column(Boolean, default=False)

    # Compatibility field for legacy queries
    Gender = Column(String(20))

    case = relationship("CaseMaster", back_populates="victims")

class Accused(Base):
    __tablename__ = "Accused"

    AccusedMasterID = Column(Integer, primary_key=True)
    CaseMasterID = Column(Integer, ForeignKey("CaseMaster.CaseMasterID", ondelete="CASCADE"))
    AccusedName = Column(String(150), nullable=False)
    AgeYear = Column(Integer)
    GenderID = Column(String(20))
    PersonID = Column(String(10)) # A1, A2, etc.
    
    # Compatibility fields for legacy queries
    Gender = Column(String(20))
    PhoneNo = Column(String(20))
    RiskScoreOverall = Column(Integer, default=50)
    MotivatedOffender = Column(Integer, default=50)
    TargetSuitability = Column(Integer, default=50)
    AbsenceOfGuardian = Column(Integer, default=50)
    SocioEconomicIndex = Column(Integer, default=50)
    UrbanizationDensity = Column(Integer, default=50)
    CriminalHistoryCount = Column(Integer, default=0)
    ModusOperandi = Column(Text)
    IsMule = Column(Boolean, default=False)
    IsKingpin = Column(Boolean, default=False)

    case = relationship("CaseMaster", back_populates="accused_list")

class ArrestSurrender(Base):
    __tablename__ = "ArrestSurrender"
    ArrestSurrenderID = Column(Integer, primary_key=True)
    CaseMasterID = Column(Integer, ForeignKey("CaseMaster.CaseMasterID", ondelete="CASCADE"))
    ArrestSurrenderTypeID = Column(Integer)
    ArrestSurrenderDate = Column(DateTime)
    ArrestSurrenderStateId = Column(Integer, ForeignKey("State.StateID"))
    ArrestSurrenderDistrictId = Column(Integer, ForeignKey("District.DistrictID"))
    PoliceStationID = Column(Integer, ForeignKey("Unit.UnitID"))
    IOID = Column(Integer, ForeignKey("Employee.EmployeeID"))
    CourtID = Column(Integer, ForeignKey("Court.CourtID"))
    AccusedMasterID = Column(Integer, ForeignKey("Accused.AccusedMasterID", ondelete="CASCADE"))
    IsAccused = Column(Integer)
    IsComplainantAccused = Column(Integer)

class ChargesheetDetails(Base):
    __tablename__ = "ChargesheetDetails"

    CSID = Column(Integer, primary_key=True)
    CaseMasterID = Column(Integer, ForeignKey("CaseMaster.CaseMasterID", ondelete="CASCADE"), unique=True)
    csdate = Column(DateTime, nullable=False)
    cstype = Column(String(50), nullable=False) # Chargesheet, False Case, Undetected
    PolicePersonID = Column(Integer, ForeignKey("Employee.EmployeeID"))

    # Compatibility fields for legacy queries
    IO = Column(String(100))

    case = relationship("CaseMaster", back_populates="chargesheet")

class CrimeHeadActSection(Base):
    __tablename__ = "CrimeHeadActSection"
    CrimeHeadID = Column(Integer, ForeignKey("CrimeHead.CrimeHeadID"), primary_key=True)
    ActCode = Column(String(50), ForeignKey("Act.ActCode"), primary_key=True)
    SectionCode = Column(Integer, primary_key=True)
