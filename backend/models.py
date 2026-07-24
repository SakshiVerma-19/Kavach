# backend/models.py
from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base

class CaseMaster(Base):
    __tablename__ = "CaseMaster"

    CaseMasterID = Column(Integer, primary_key=True, index=True, autoincrement=True)
    CrimeNo = Column(String(50), unique=True, index=True, nullable=False)
    CaseNo = Column(String(50), nullable=False)
    CrimeRegisteredDate = Column(DateTime, nullable=False)
    IncidentFromDate = Column(DateTime)
    IncidentToDate = Column(DateTime)
    InfoReceivedPSDate = Column(DateTime)
    latitude = Column(Float)
    longitude = Column(Float)
    BriefFacts = Column(Text)
    BriefFactsKannada = Column(Text)
    CaseStatus = Column(String(50), default="Under Investigation")
    PoliceStation = Column(String(100), default="Koramangala Police Station")
    CrimeCategory = Column(String(50), default="FIR")
    GravityOffence = Column(String(50), default="Non-Heinous")
    CrimeMajorHead = Column(String(100))
    CrimeMinorHead = Column(String(100))

    # Relationships
    complainant = relationship("ComplainantDetails", back_populates="case", uselist=False, cascade="all, delete-orphan")
    victims = relationship("Victim", back_populates="case", cascade="all, delete-orphan")
    accused_list = relationship("Accused", back_populates="case", cascade="all, delete-orphan")
    chargesheet = relationship("ChargesheetDetails", back_populates="case", uselist=False, cascade="all, delete-orphan")

class ComplainantDetails(Base):
    __tablename__ = "ComplainantDetails"

    ComplainantID = Column(Integer, primary_key=True, index=True, autoincrement=True)
    CaseMasterID = Column(Integer, ForeignKey("CaseMaster.CaseMasterID", ondelete="CASCADE"))
    ComplainantName = Column(String(150), nullable=False)
    AgeYear = Column(Integer)
    Occupation = Column(String(100))
    Religion = Column(String(50))
    Caste = Column(String(50))
    Gender = Column(String(20))

    case = relationship("CaseMaster", back_populates="complainant")

class Victim(Base):
    __tablename__ = "Victim"

    VictimMasterID = Column(Integer, primary_key=True, index=True, autoincrement=True)
    CaseMasterID = Column(Integer, ForeignKey("CaseMaster.CaseMasterID", ondelete="CASCADE"))
    VictimName = Column(String(150), nullable=False)
    AgeYear = Column(Integer)
    Gender = Column(String(20))
    VictimPolice = Column(Boolean, default=False)

    case = relationship("CaseMaster", back_populates="victims")

class Accused(Base):
    __tablename__ = "Accused"

    AccusedMasterID = Column(Integer, primary_key=True, index=True, autoincrement=True)
    CaseMasterID = Column(Integer, ForeignKey("CaseMaster.CaseMasterID", ondelete="CASCADE"))
    AccusedName = Column(String(150), nullable=False)
    AgeYear = Column(Integer)
    Gender = Column(String(20))
    PersonID = Column(String(10)) # A1, A2, etc.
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

class ChargesheetDetails(Base):
    __tablename__ = "ChargesheetDetails"

    CSID = Column(Integer, primary_key=True, index=True, autoincrement=True)
    CaseMasterID = Column(Integer, ForeignKey("CaseMaster.CaseMasterID", ondelete="CASCADE"), unique=True)
    csdate = Column(DateTime, nullable=False)
    cstype = Column(String(50), nullable=False) # Chargesheet, False Case, Undetected
    IO = Column(String(100))

    case = relationship("CaseMaster", back_populates="chargesheet")
