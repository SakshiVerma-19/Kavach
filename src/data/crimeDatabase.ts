// Karnataka Police FIR Database Schema - Mock Database Layer
// Matches the provided ER Diagram and definitions.

export interface Complainant {
  ComplainantName: string;
  AgeYear: number;
  Occupation: string;
  Religion: string;
  Caste: string;
  Gender: string;
}

export interface Victim {
  VictimName: string;
  AgeYear: number;
  Gender: string;
  VictimPolice: boolean;
}

export interface RiskScore {
  motivatedOffender: number;   // 0 to 100
  targetSuitability: number;   // 0 to 100
  absenceOfGuardian: number;   // 0 to 100
  overall: number;             // Weighted Average
}

export interface SocioDemographic {
  age: number;
  economicStressIndex: number; // 0 to 100 (high = low income/high stress)
  urbanizationDensity: number; // 0 to 100
  criminalHistoryCount: number;
}

export interface Accused {
  AccusedMasterID: number;
  AccusedName: string;
  AgeYear: number;
  Gender: string;
  PersonID: string; // A1, A2, A3 etc
  RiskScore: RiskScore;
  RiskExplanation: string;
  SocioDemographic: SocioDemographic;
  ModusOperandi: string;
  IsMule: boolean;
  IsKingpin: boolean;
  PhoneNo: string;
}

export interface ArrestSurrender {
  ArrestSurrenderID: number;
  ArrestSurrenderDate: string;
  Location: string;
  IO: string;
  Status: string;
  IsAccused: boolean;
  AccusedMasterID?: number;
}

export interface Chargesheet {
  CSID: number;
  csdate: string;
  cstype: 'Chargesheet' | 'False Case' | 'Undetected';
  IO: string;
}

export interface FIR {
  CaseMasterID: number;
  CrimeNo: string;
  CaseNo: string;
  CrimeRegisteredDate: string;
  PoliceStation: string;
  CrimeCategory: string; // FIR, UDR, PAR, Zero FIR
  GravityOffence: 'Heinous' | 'Non-Heinous';
  CrimeMajorHead: string; // e.g. Cyber Crime, Theft, Robbery
  CrimeMinorHead: string; // e.g. ATM Fraud, Housebreaking, Phishing
  CaseStatus: string; // Under Investigation, Charge Sheeted, Closed
  latitude: number;
  longitude: number;
  BriefFacts: string;
  BriefFactsKannada: string;
  IncidentFromDate: string;
  IncidentToDate: string;
  InfoReceivedPSDate: string;
  Complainant: Complainant;
  Victims: Victim[];
  Accused: Accused[];
  ArrestSurrender: ArrestSurrender[];
  Chargesheet: Chargesheet | null;
}

export interface Transaction {
  TxnID: string;
  SenderAccount: string;
  SenderName: string;
  ReceiverAccount: string;
  ReceiverName: string;
  Amount: number;
  Timestamp: string;
  Status: string;
  IsSuspicious: boolean;
  FlowStep: number; // For shell trail routing visualization
}

export interface BankAccount {
  AccountNo: string;
  HolderName: string;
  BankName: string;
  Balance: number;
  IsMule: boolean;
  IsSuspicious: boolean;
  PhoneNo: string;
}

export interface Vehicle {
  RegistrationNo: string;
  MakeModel: string;
  Color: string;
  OwnerName: string;
  LinkedCases: string[]; // CrimeNo list
}

// Coordinate constants for Bengaluru neighborhoods
export const LOCATION_COORDINATES = {
  Koramangala: { lat: 12.9352, lng: 77.6245 },
  Indiranagar: { lat: 12.9719, lng: 77.6412 },
  Jayanagar: { lat: 12.9308, lng: 77.5830 },
  Whitefield: { lat: 12.9698, lng: 77.7500 },
  Majestic: { lat: 12.9767, lng: 77.5729 },
  HSRLayout: { lat: 12.9105, lng: 77.6450 },
  Malleshwaram: { lat: 12.9961, lng: 77.5714 }
};

// ----------------------------------------------------
// SCENARIO SEEDS & BASE ENTITIES
// ----------------------------------------------------

export const MOCK_ACCOUNTS: BankAccount[] = [
  // Scenario 1 Mule Accounts
  { AccountNo: "10984738491", HolderName: "Rajesh Kumar", BankName: "State Bank of India", Balance: 4500, IsMule: true, IsSuspicious: true, PhoneNo: "+91 98452 10924" },
  { AccountNo: "40294827481", HolderName: "Amit Shah", BankName: "Canara Bank", Balance: 12500, IsMule: true, IsSuspicious: true, PhoneNo: "+91 88472 90184" },
  // Scenario 2 Money Trail Accounts (Shell Chain)
  { AccountNo: "90876123450", HolderName: "Priyadh Nair", BankName: "HDFC Bank", Balance: 154000, IsMule: true, IsSuspicious: true, PhoneNo: "+91 99281 74619" },
  { AccountNo: "90876123451", HolderName: "Apex Shell Enterprise Ltd", BankName: "ICICI Bank (Bengaluru)", Balance: 1450000, IsMule: true, IsSuspicious: true, PhoneNo: "+91 80492 84729" },
  { AccountNo: "90876123452", HolderName: "Global Trade LLC", BankName: "Federal Bank (Kochi)", Balance: 3450000, IsMule: true, IsSuspicious: true, PhoneNo: "+91 79283 10293" },
  { AccountNo: "90876123453", HolderName: "Skyline Holdings Group", BankName: "Standard Chartered (Mumbai)", Balance: 8200000, IsMule: true, IsSuspicious: true, PhoneNo: "+91 22894 10293" },
  { AccountNo: "90876123454", HolderName: "Panama Crown Corp", BankName: "Offshore Bank (Seychelles)", Balance: 19500000, IsMule: false, IsSuspicious: true, PhoneNo: "+248 930 1839" },
  // Normal accounts
  { AccountNo: "20194837493", HolderName: "Harish Murthy", BankName: "Karnataka Bank", Balance: 150000, IsMule: false, IsSuspicious: false, PhoneNo: "+91 94481 02938" },
  { AccountNo: "50293847293", HolderName: "Deepa Patil", BankName: "Axis Bank", Balance: 75000, IsMule: false, IsSuspicious: false, PhoneNo: "+91 91283 48293" }
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  // Scenario 2: Cyber Shell Account Flow
  { TxnID: "TXN1001", SenderAccount: "20194837493", SenderName: "Harish Murthy (Victim)", ReceiverAccount: "90876123450", ReceiverName: "Priyadh Nair (Mule Account 1)", Amount: 1500000, Timestamp: "2026-07-20T10:30:00Z", Status: "Completed", IsSuspicious: true, FlowStep: 1 },
  { TxnID: "TXN1002", SenderAccount: "90876123450", SenderName: "Priyadh Nair", ReceiverAccount: "90876123451", ReceiverName: "Apex Shell Enterprise Ltd (Mule Account 2)", Amount: 1450000, Timestamp: "2026-07-20T11:15:00Z", Status: "Completed", IsSuspicious: true, FlowStep: 2 },
  { TxnID: "TXN1003", SenderAccount: "90876123451", SenderName: "Apex Shell Enterprise Ltd", ReceiverAccount: "90876123452", ReceiverName: "Global Trade LLC (Mule Account 3)", Amount: 1400000, Timestamp: "2026-07-20T14:45:00Z", Status: "Completed", IsSuspicious: true, FlowStep: 3 },
  { TxnID: "TXN1004", SenderAccount: "90876123452", SenderName: "Global Trade LLC", ReceiverAccount: "90876123453", ReceiverName: "Skyline Holdings Group (Shell Layer)", Amount: 1350000, Timestamp: "2026-07-21T09:00:00Z", Status: "Completed", IsSuspicious: true, FlowStep: 4 },
  { TxnID: "TXN1005", SenderAccount: "90876123453", SenderName: "Skyline Holdings Group", ReceiverAccount: "90876123454", ReceiverName: "Panama Crown Corp (Offshore Account)", Amount: 1300000, Timestamp: "2026-07-21T13:20:00Z", Status: "Completed", IsSuspicious: true, FlowStep: 5 }
];

export const MOCK_VEHICLES: Vehicle[] = [
  { RegistrationNo: "KA-01-MJ-8821", MakeModel: "Maruti Suzuki Swift", Color: "White", OwnerName: "Vikram Hegde", LinkedCases: ["104430006202600001", "104430006202600002"] },
  { RegistrationNo: "KA-03-HL-4421", MakeModel: "Honda Activa", Color: "Black", OwnerName: "Munna Bhai", LinkedCases: ["104430006202600020"] },
  { RegistrationNo: "KA-05-PQ-9081", MakeModel: "Hyundai i20", Color: "Grey", OwnerName: "Rajesh Kumar", LinkedCases: ["104430006202600001"] }
];

// Rich detailed Accused profiles
const ACCUSED_PROFILES = {
  rajesh: {
    AccusedMasterID: 201,
    AccusedName: "Rajesh Kumar",
    AgeYear: 28,
    Gender: "Male",
    PersonID: "A1",
    PhoneNo: "+91 98452 10924",
    RiskScore: {
      motivatedOffender: 75,
      targetSuitability: 60,
      absenceOfGuardian: 80,
      overall: 71
    },
    RiskExplanation: "Financial stress due to unemployment coupled with access to skimmer hardware. Recruited as a cash-out mule by Vikram Hegde (A2).",
    SocioDemographic: {
      age: 28,
      economicStressIndex: 82,
      urbanizationDensity: 90,
      criminalHistoryCount: 1
    },
    ModusOperandi: "ATM Card Skimming. Withdraws cash from ATMs during late-night hours using cloned debit cards. Uses helmet and visor to conceal identity.",
    IsMule: true,
    IsKingpin: false
  },
  vikram: {
    AccusedMasterID: 202,
    AccusedName: "Vikram Hegde",
    AgeYear: 42,
    Gender: "Male",
    PersonID: "A2",
    PhoneNo: "+91 91104 28493",
    RiskScore: {
      motivatedOffender: 90,
      targetSuitability: 85,
      absenceOfGuardian: 70,
      overall: 82
    },
    RiskExplanation: "Organized crime syndicate kingpin. Motivated by high illicit margins. Leverages mules and shell accounts to minimize personal footprint.",
    SocioDemographic: {
      age: 42,
      economicStressIndex: 20,
      urbanizationDensity: 85,
      criminalHistoryCount: 7
    },
    ModusOperandi: "Syndicate Coordinator. Imports card reader skimmers from cross-border channels, programs cards, distributes them to mules, and runs money laundering.",
    IsMule: false,
    IsKingpin: true
  },
  amit: {
    AccusedMasterID: 203,
    AccusedName: "Amit Shah",
    AgeYear: 24,
    Gender: "Male",
    PersonID: "A3",
    PhoneNo: "+91 88472 90184",
    RiskScore: {
      motivatedOffender: 65,
      targetSuitability: 60,
      absenceOfGuardian: 75,
      overall: 66
    },
    RiskExplanation: "Low economic standing and peer pressure. Acts under direct instruction of Vikram Hegde to withdraw skimming collections.",
    SocioDemographic: {
      age: 24,
      economicStressIndex: 88,
      urbanizationDensity: 92,
      criminalHistoryCount: 0
    },
    ModusOperandi: "ATM Withdrawals. Receives cloned cards from Vikram Hegde and performs cash-out sweeps at multiple ATMs within a 2-hour window.",
    IsMule: true,
    IsKingpin: false
  },
  sanjay: {
    AccusedMasterID: 204,
    AccusedName: "Sanjay Dutt",
    AgeYear: 35,
    Gender: "Male",
    PersonID: "A4",
    PhoneNo: "+91 98864 12345",
    RiskScore: {
      motivatedOffender: 80,
      targetSuitability: 90,
      absenceOfGuardian: 70,
      overall: 80
    },
    RiskExplanation: "Cyber shell coordinator. High technical capacity. Motivated by laundering proceeds of investment scams.",
    SocioDemographic: {
      age: 35,
      economicStressIndex: 30,
      urbanizationDensity: 95,
      criminalHistoryCount: 3
    },
    ModusOperandi: "Shell Company Layering. Registers fake businesses, opens corporate bank accounts with forged documentation, and coordinates automated money transfers.",
    IsMule: false,
    IsKingpin: true
  },
  priyah: {
    AccusedMasterID: 205,
    AccusedName: "Priyadh Nair",
    AgeYear: 31,
    Gender: "Female",
    PersonID: "A5",
    PhoneNo: "+91 99281 74619",
    RiskScore: {
      motivatedOffender: 55,
      targetSuitability: 70,
      absenceOfGuardian: 80,
      overall: 67
    },
    RiskExplanation: "Recruited online under the guise of a work-from-home accounting job. Unwittingly processes illicit funds.",
    SocioDemographic: {
      age: 31,
      economicStressIndex: 65,
      urbanizationDensity: 80,
      criminalHistoryCount: 0
    },
    ModusOperandi: "Account Mule. Receives direct deposits of victim funds and immediately transfers them to Apex Shell Enterprise accounts, keeping a 2% commission.",
    IsMule: true,
    IsKingpin: false
  },
  munna: {
    AccusedMasterID: 206,
    AccusedName: "Munna Bhai",
    AgeYear: 29,
    Gender: "Male",
    PersonID: "A7",
    PhoneNo: "+91 90082 38491",
    RiskScore: {
      motivatedOffender: 95,
      targetSuitability: 90,
      absenceOfGuardian: 95,
      overall: 93
    },
    RiskExplanation: "Habitual property offender. High motivation, target selection based on wealth indicators, operates during holiday weekends (absence of guardian).",
    SocioDemographic: {
      age: 29,
      economicStressIndex: 90,
      urbanizationDensity: 88,
      criminalHistoryCount: 12
    },
    ModusOperandi: "Night Housebreaking. Targets affluent, locked residential units in Jayanagar. Cuts power grids/CCTV wiring, uses gas cutters to break iron grills.",
    IsMule: false,
    IsKingpin: false
  },
  jagdish: {
    AccusedMasterID: 207,
    AccusedName: "Jagdish Rao",
    AgeYear: 33,
    Gender: "Male",
    PersonID: "A8",
    PhoneNo: "+91 81234 56789",
    RiskScore: {
      motivatedOffender: 85,
      targetSuitability: 80,
      absenceOfGuardian: 90,
      overall: 85
    },
    RiskExplanation: "Repeat property burglar. Cooperates with Munna Bhai. High motivation driven by narcotic substance addiction.",
    SocioDemographic: {
      age: 33,
      economicStressIndex: 95,
      urbanizationDensity: 75,
      criminalHistoryCount: 6
    },
    ModusOperandi: "Lookout and Gatekeeper. Provides logistics, scouts targets during the day, and keeps watch during break-ins.",
    IsMule: false,
    IsKingpin: false
  }
};

// ----------------------------------------------------
// HAND-CRAFTED HIGH FIDELITY FIRS (15 RECORDS)
// ----------------------------------------------------

const BASE_FIRS: FIR[] = [
  // Scenario 1: Organized ATM Fraud Syndicate in Koramangala
  {
    CaseMasterID: 1,
    CrimeNo: "104430006202600001",
    CaseNo: "202600001",
    CrimeRegisteredDate: "2026-07-15T09:30:00Z",
    PoliceStation: "Koramangala Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Non-Heinous",
    CrimeMajorHead: "Cyber Crime",
    CrimeMinorHead: "ATM Fraud",
    CaseStatus: "Under Investigation",
    latitude: LOCATION_COORDINATES.Koramangala.lat + 0.002,
    longitude: LOCATION_COORDINATES.Koramangala.lng - 0.003,
    BriefFacts: "Complainant reported that an unauthorized withdrawal of INR 40,000 occurred from his account via an ATM in Koramangala 3rd Block. Security footage reveals a suspect wearing a black helmet and visor entering the kiosk. Forensic audit of the ATM slot revealed a miniature magnetic strip skimmer and a micro pinhole camera attached to the keypad panel. Accused Rajesh Kumar (A1) arrested on site during card swap.",
    BriefFactsKannada: "ಕೋರಮಂಗಲ 3ನೇ ಬ್ಲಾಕ್‌ನ ಎಟಿಎಂನಿಂದ ತಮ್ಮ ಖಾತೆಯಿಂದ 40,000 ರೂ.ಗಳ ಅನಧಿಕೃತ ನಗದು ವಿತ್‌ಡ್ರಾ ಮಾಡಲಾಗಿದೆ ಎಂದು ದೂರುದಾರರು ವರದಿ ಮಾಡಿದ್ದಾರೆ. ಕಪ್ಪು ಹೆಲ್ಮೆಟ್ ಧರಿಸಿದ ಶಂಕಿತ ವ್ಯಕ್ತಿ ಎಟಿಎಂ ಒಳಗೆ ಪ್ರವೇಶಿಸುತ್ತಿರುವುದು ಸಿಸಿಟಿವಿಯಲ್ಲಿ ಕಂಡುಬಂದಿದೆ. ಎಟಿಎಂ ಸ್ಲಾಟ್ ಪರಿಶೀಲಿಸಿದಾಗ ಮ್ಯಾಗ್ನೆಟಿಕ್ ಸ್ಟ್ರಿಪ್ ಸ್ಕಿಮ್ಮರ್ ಮತ್ತು ಕೀಪ್ಯಾಡ್ ಬಳಿ ಸಣ್ಣ ಕ್ಯಾಮೆರಾ ಪತ್ತೆಯಾಗಿದೆ. ಕಾರ್ಡ್ ಬದಲಾಯಿಸುವಾಗ ಆರೋಪಿ ರಾಜೇಶ್ ಕುಮಾರ್ (A1) ನನ್ನು ಸ್ಥಳದಲ್ಲೇ ಬಂಧಿಸಲಾಗಿದೆ.",
    IncidentFromDate: "2026-07-14T23:00:00Z",
    IncidentToDate: "2026-07-14T23:15:00Z",
    InfoReceivedPSDate: "2026-07-15T08:00:00Z",
    Complainant: {
      ComplainantName: "Venkatesh Prasad",
      AgeYear: 45,
      Occupation: "IT Consultant",
      Religion: "Hindu",
      Caste: "Brahmin",
      Gender: "Male"
    },
    Victims: [
      { VictimName: "Venkatesh Prasad", AgeYear: 45, Gender: "Male", VictimPolice: false }
    ],
    Accused: [ACCUSED_PROFILES.rajesh, ACCUSED_PROFILES.vikram],
    ArrestSurrender: [
      {
        ArrestSurrenderID: 101,
        ArrestSurrenderDate: "2026-07-15",
        Location: "Koramangala 3rd Block, Bengaluru",
        IO: "Inspector Raghavendra Swamy",
        Status: "Judicial Custody",
        IsAccused: true
      }
    ],
    Chargesheet: null
  },
  {
    CaseMasterID: 2,
    CrimeNo: "104430006202600002",
    CaseNo: "202600002",
    CrimeRegisteredDate: "2026-07-16T11:00:00Z",
    PoliceStation: "Koramangala Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Non-Heinous",
    CrimeMajorHead: "Cyber Crime",
    CrimeMinorHead: "ATM Fraud",
    CaseStatus: "Under Investigation",
    latitude: LOCATION_COORDINATES.Koramangala.lat - 0.001,
    longitude: LOCATION_COORDINATES.Koramangala.lng + 0.002,
    BriefFacts: "Multiple complaints received regarding ATM cloning at a kiosk on Koramangala 80 Feet Road. Total stolen amount INR 1,80,000. Suspect vehicle White Swift (KA-01-MJ-8821) tracked by ANPR cameras. Accused Amit Shah (A3) was operating under guidance of Vikram Hegde (A2) who supplied cloned cards and skimmer data.",
    BriefFactsKannada: "ಕೋರಮಂಗಲ 80 ಅಡಿ ರಸ್ತೆಯ ಎಟಿಎಂನಲ್ಲಿ ಕಾರ್ಡ್ ಕ್ಲೋನಿಂಗ್ ಮೂಲಕ ಹಲವರ ಖಾತೆಯಿಂದ ಒಟ್ಟು 1,80,000 ರೂ. ಕಳವು ಮಾಡಲಾಗಿದೆ ಎಂದು ದೂರುಗಳು ಬಂದಿವೆ. ಶಂಕಿತ ಬಿಳಿ ಬಣ್ಣದ ಸ್ವಿಫ್ಟ್ ಕಾರನ್ನು (KA-01-MJ-8821) ಎಎನ್‌ಪಿಆರ್ ಕ್ಯಾಮೆರಾಗಳ ಮೂಲಕ ಪತ್ತೆ ಮಾಡಲಾಗಿದೆ. ವಿಕ್ರಮ್ ಹೆಗಡೆ (A2) ನೀಡಿದ ಕ್ಲೋನ್ ಕಾರ್ಡ್‌ಗಳ ಮೂಲಕ ಅಮಿತ್ ಶಾ (A3) ನಗದು ವಿತ್‌ಡ್ರಾ ಮಾಡಿರುವುದು ಪತ್ತೆಯಾಗಿದೆ.",
    IncidentFromDate: "2026-07-15T02:00:00Z",
    IncidentToDate: "2026-07-15T05:00:00Z",
    InfoReceivedPSDate: "2026-07-16T09:00:00Z",
    Complainant: {
      ComplainantName: "Sudha Murthy",
      AgeYear: 62,
      Occupation: "Retired Teacher",
      Religion: "Hindu",
      Caste: "Lingayat",
      Gender: "Female"
    },
    Victims: [
      { VictimName: "Sudha Murthy", AgeYear: 62, Gender: "Female", VictimPolice: false },
      { VictimName: "Kiran Gowda", AgeYear: 34, Gender: "Male", VictimPolice: false }
    ],
    Accused: [ACCUSED_PROFILES.amit, ACCUSED_PROFILES.vikram],
    ArrestSurrender: [
      {
        ArrestSurrenderID: 102,
        ArrestSurrenderDate: "2026-07-17",
        Location: "HSR Layout, Bengaluru",
        IO: "Inspector Raghavendra Swamy",
        Status: "Police Custody",
        IsAccused: true
      }
    ],
    Chargesheet: null
  },

  // Scenario 2: Cross-Border Cyber Shell Account Money Trail
  {
    CaseMasterID: 10,
    CrimeNo: "104430006202600010",
    CaseNo: "202600010",
    CrimeRegisteredDate: "2026-07-21T15:30:00Z",
    PoliceStation: "Indiranagar Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Heinous",
    CrimeMajorHead: "Cyber Crime",
    CrimeMinorHead: "Online Investment Scam",
    CaseStatus: "Under Investigation",
    latitude: LOCATION_COORDINATES.Indiranagar.lat + 0.001,
    longitude: LOCATION_COORDINATES.Indiranagar.lng + 0.003,
    BriefFacts: "Victim Harish Murthy was defrauded of INR 15,00,000 under the pretext of a high-yield crypto investment program. Funds were transferred online to HDFC account 90876123450 under the name Priyadh Nair (A5). Cyber Cell analysis revealed the funds were immediately structured and layered through three shell companies (Apex Shell, Global Trade, Skyline Holdings) before being routed to a Seychelles offshore account. Accused Sanjay Dutt (A4) flagged as kingpin coordinating the shell chain.",
    BriefFactsKannada: "ಹೆಚ್ಚಿನ ಲಾಭದ ಆಮಿಷ ಒಡ್ಡಿ ಹರೀಶ್ ಮೂರ್ತಿ ಎಂಬುವರಿಂದ 15,00,000 ರೂ.ಗಳನ್ನು ಆನ್‌ಲೈನ್ ಮೂಲಕ ವರ್ಗಾಯಿಸಿಕೊಂಡು ವಂಚಿಸಲಾಗಿದೆ. ಈ ಹಣವು ಪ್ರಿಯಾ ನಾಯರ್ (A5) ಹೆಸರಿನ ಎಚ್‌ಡಿಎಫ್‌ಸಿ ಖಾತೆಗೆ 90876123450 ವರ್ಗಾವಣೆಯಾಗಿದೆ. ಸೈಬರ್ ಸೆಲ್ ತನಿಖೆಯಲ್ಲಿ ಈ ಹಣವನ್ನು ತಕ್ಷಣವೇ ಮೂರು ಶೆಲ್ ಕಂಪನಿಗಳ ಮೂಲಕ ವರ್ಗಾವಣೆ ಮಾಡಿ ಅಂತಿಮವಾಗಿ ಸೆಶೆಲ್ಸ್ ಆಫ್‌ಶೋರ್ ಖಾತೆಗೆ ರವಾನಿಸಲಾಗಿದೆ ಎಂದು ತಿಳಿದುಬಂದಿದೆ. ಸಂಜಯ್ ದತ್ (A4) ಈ ಜಾಲದ ರೂವಾರಿಯಾಗಿದ್ದಾನೆ.",
    IncidentFromDate: "2026-07-20T10:00:00Z",
    IncidentToDate: "2026-07-21T13:30:00Z",
    InfoReceivedPSDate: "2026-07-21T14:45:00Z",
    Complainant: {
      ComplainantName: "Harish Murthy",
      AgeYear: 52,
      Occupation: "Business Owner",
      Religion: "Hindu",
      Caste: "Vokkaliga",
      Gender: "Male"
    },
    Victims: [
      { VictimName: "Harish Murthy", AgeYear: 52, Gender: "Male", VictimPolice: false }
    ],
    Accused: [ACCUSED_PROFILES.priyah, ACCUSED_PROFILES.sanjay],
    ArrestSurrender: [],
    Chargesheet: null
  },

  // Scenario 3: High-Risk Repeat Offenders in Jayanagar
  {
    CaseMasterID: 20,
    CrimeNo: "104430006202600020",
    CaseNo: "202600020",
    CrimeRegisteredDate: "2026-07-10T08:00:00Z",
    PoliceStation: "Jayanagar Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Heinous",
    CrimeMajorHead: "Theft",
    CrimeMinorHead: "Housebreaking by Night",
    CaseStatus: "Charge Sheeted",
    latitude: LOCATION_COORDINATES.Jayanagar.lat + 0.003,
    longitude: LOCATION_COORDINATES.Jayanagar.lng - 0.002,
    BriefFacts: "Locked villa in Jayanagar 4th Block burglarized between 12:00 AM and 03:00 AM. Gold ornaments worth INR 12,00,000 and cash INR 3,00,000 stolen. CCTV cameras surrounding the house were disabled by cutting the main power cable. Modus Operandi matches repeat offender Munna Bhai (A7) who cuts power grids before entry. Accused Jagdish Rao (A8) arrested using CCTV from adjacent street while driving getaway scooter KA-03-HL-4421.",
    BriefFactsKannada: "ಜಯನಗರ 4ನೇ ಬ್ಲಾಕ್‌ನಲ್ಲಿ ಬೀಗ ಹಾಕಿದ್ದ ಮನೆಯಲ್ಲಿ ಮಧ್ಯರಾತ್ರಿ 12 ರಿಂದ 3 ಗಂಟೆಯ ನಡುವೆ ಕಳ್ಳತನ ನಡೆದಿದೆ. 12,00,000 ರೂ. ಮೌಲ್ಯದ ಚಿನ್ನದ ಒಡವೆಗಳು ಮತ್ತು 3,00,000 ರೂ. ನಗದು ಕಳುವಾಗಿದೆ. ಪವರ್ ಕಟ್ ಮಾಡಿ ಸಿಸಿಟಿವಿ ಕ್ಯಾಮೆರಾಗಳನ್ನು ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿರುವುದು ಪತ್ತೆಯಾಗಿದೆ. ಇದು ಹಳೆಯ ಕಳ್ಳ ಮುನ್ನಾ ಭಾಯ್ (A7) ತಂತ್ರಕ್ಕೆ ಹೋಲುತ್ತದೆ. ತಪ್ಪಿಸಿಕೊಳ್ಳಲು ಬಳಸಿದ ಸ್ಕೂಟರ್ (KA-03-HL-4421) ಮೂಲಕ ಜಗದೀಶ್ ರಾವ್ (A8) ನನ್ನು ಬಂಧಿಸಲಾಗಿದೆ.",
    IncidentFromDate: "2026-07-10T00:00:00Z",
    IncidentToDate: "2026-07-10T03:00:00Z",
    InfoReceivedPSDate: "2026-07-10T07:00:00Z",
    Complainant: {
      ComplainantName: "Ananth Ram",
      AgeYear: 58,
      Occupation: "Software Director",
      Religion: "Hindu",
      Caste: "Brahmin",
      Gender: "Male"
    },
    Victims: [
      { VictimName: "Ananth Ram", AgeYear: 58, Gender: "Male", VictimPolice: false }
    ],
    Accused: [ACCUSED_PROFILES.munna, ACCUSED_PROFILES.jagdish],
    ArrestSurrender: [
      {
        ArrestSurrenderID: 105,
        ArrestSurrenderDate: "2026-07-12",
        Location: "Jayanagar, Bengaluru",
        IO: "Inspector Manjunath Prasad",
        Status: "Judicial Custody",
        IsAccused: true
      }
    ],
    Chargesheet: {
      CSID: 501,
      csdate: "2026-07-22",
      cstype: "Chargesheet",
      IO: "Inspector Manjunath Prasad"
    }
  },
  {
    CaseMasterID: 21,
    CrimeNo: "104430006202600021",
    CaseNo: "202600021",
    CrimeRegisteredDate: "2026-07-18T09:00:00Z",
    PoliceStation: "Jayanagar Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Heinous",
    CrimeMajorHead: "Theft",
    CrimeMinorHead: "Housebreaking by Night",
    CaseStatus: "Under Investigation",
    latitude: LOCATION_COORDINATES.Jayanagar.lat - 0.002,
    longitude: LOCATION_COORDINATES.Jayanagar.lng + 0.001,
    BriefFacts: "Another case of housebreaking in Jayanagar 9th block under identical MO (cut power grid, cut iron safety door grill). Value of theft estimated at INR 8,00,000. Munna Bhai (A7) is currently absconding, suspected to be hiding in outer Bengaluru suburbs. Non-bailable warrant issued.",
    BriefFactsKannada: "ಜಯನಗರ 9ನೇ ಬ್ಲಾಕ್‌ನಲ್ಲಿ ಇದೇ ರೀತಿ ಪವರ್ ಗ್ರಿಡ್ ಕತ್ತರಿಸಿ ಮನೆಯೊಳಗೆ ನುಗ್ಗಿ 8,00,000 ರೂ. ಮೌಲ್ಯದ ವಸ್ತುಗಳನ್ನು ದೋಚಲಾಗಿದೆ. ಮುನ್ನಾ ಭಾಯ್ (A7) ಸದ್ಯ ತಲೆಮರೆಸಿಕೊಂಡಿದ್ದು, ಜಯನಗರ ಪೊಲೀಸರು ತನಿಖೆ ಮುಂದುವರೆಸಿದ್ದಾರೆ.",
    IncidentFromDate: "2026-07-17T22:30:00Z",
    IncidentToDate: "2026-07-18T02:00:00Z",
    InfoReceivedPSDate: "2026-07-18T07:30:00Z",
    Complainant: {
      ComplainantName: "Vatsala Rao",
      AgeYear: 70,
      Occupation: "Home Maker",
      Religion: "Hindu",
      Caste: "Brahmin",
      Gender: "Female"
    },
    Victims: [
      { VictimName: "Vatsala Rao", AgeYear: 70, Gender: "Female", VictimPolice: false }
    ],
    Accused: [ACCUSED_PROFILES.munna],
    ArrestSurrender: [],
    Chargesheet: null
  },

  // 10 MORE HAND-CRAFTED HIGH FIDELITY RECORDS
  {
    CaseMasterID: 3,
    CrimeNo: "104430006202600003",
    CaseNo: "202600003",
    CrimeRegisteredDate: "2026-07-02T10:15:00Z",
    PoliceStation: "Koramangala Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Non-Heinous",
    CrimeMajorHead: "Theft",
    CrimeMinorHead: "Shop Theft",
    CaseStatus: "Closed",
    latitude: LOCATION_COORDINATES.Koramangala.lat + 0.005,
    longitude: LOCATION_COORDINATES.Koramangala.lng + 0.004,
    BriefFacts: "Theft of electronics worth INR 45,000 from a showroom in Koramangala Forum Mall. Shoplifter apprehended by store security and handed over to police. Goods recovered on site.",
    BriefFactsKannada: "ಕೋರಮಂಗಲದ ಫೋರಂ ಮಾಲ್‌ನಲ್ಲಿ 45,000 ರೂ. ಮೌಲ್ಯದ ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್ ಕಳವು ಮಾಡಿದ ಕಳ್ಳನನ್ನು ಭದ್ರತಾ ಸಿಬ್ಬಂದಿ ಹಿಡಿದು ಪೊಲೀಸರಿಗೆ ಒಪ್ಪಿಸಿದ್ದಾರೆ. ಕದ್ದ ವಸ್ತುಗಳನ್ನು ವಶಪಡಿಸಿಕೊಳ್ಳಲಾಗಿದೆ.",
    IncidentFromDate: "2026-07-02T09:45:00Z",
    IncidentToDate: "2026-07-02T10:00:00Z",
    InfoReceivedPSDate: "2026-07-02T10:10:00Z",
    Complainant: {
      ComplainantName: "Ramesh Sen",
      AgeYear: 32,
      Occupation: "Showroom Manager",
      Religion: "Hindu",
      Caste: "General",
      Gender: "Male"
    },
    Victims: [
      { VictimName: "Apex Electronics", AgeYear: 0, Gender: "Other", VictimPolice: false }
    ],
    Accused: [
      {
        AccusedMasterID: 301,
        AccusedName: "Karthik Gowda",
        AgeYear: 22,
        Gender: "Male",
        PersonID: "A15",
        RiskScore: { motivatedOffender: 40, targetSuitability: 30, absenceOfGuardian: 20, overall: 30 },
        RiskExplanation: "First-time offender, shoplifting out of peer pressure.",
        SocioDemographic: { age: 22, economicStressIndex: 45, urbanizationDensity: 90, criminalHistoryCount: 0 },
        ModusOperandi: "Shoplifting by hiding small objects in baggy clothing.",
        IsMule: false,
        IsKingpin: false,
        PhoneNo: "+91 90283 83920"
      }
    ],
    ArrestSurrender: [
      {
        ArrestSurrenderID: 110,
        ArrestSurrenderDate: "2026-07-02",
        Location: "Forum Mall, Koramangala",
        IO: "PSI Srinivas Rao",
        Status: "Bail Granted",
        IsAccused: true
      }
    ],
    Chargesheet: {
      CSID: 502,
      csdate: "2026-07-10",
      cstype: "Chargesheet",
      IO: "PSI Srinivas Rao"
    }
  },
  {
    CaseMasterID: 4,
    CrimeNo: "104430006202600004",
    CaseNo: "202600004",
    CrimeRegisteredDate: "2026-07-05T14:20:00Z",
    PoliceStation: "Koramangala Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Heinous",
    CrimeMajorHead: "Robbery",
    CrimeMinorHead: "Chain Snatching",
    CaseStatus: "Under Investigation",
    latitude: LOCATION_COORDINATES.Koramangala.lat - 0.004,
    longitude: LOCATION_COORDINATES.Koramangala.lng - 0.005,
    BriefFacts: "Two suspects on a black motorcycle (no license plate) snatched a gold chain weighing 40 grams from a woman walking in Koramangala 1st Block. Victim suffered minor neck injuries. M.O. matches local gang members operating on stolen scooters.",
    BriefFactsKannada: "ಕೋರಮಂಗಲ 1ನೇ ಬ್ಲಾಕ್‌ನಲ್ಲಿ ನಡೆದುಕೊಂಡು ಹೋಗುತ್ತಿದ್ದ ಮಹಿಳೆಯ ಚಿನ್ನದ ಚೈನ್ ಕಸಿದುಕೊಂಡು ಮೋಟಾರ್ ಸೈಕಲ್‌ನಲ್ಲಿ ಇಬ್ಬರು ಪರಾರಿಯಾಗಿದ್ದಾರೆ. ಗಾಯಗೊಂಡ ಮಹಿಳೆಗೆ ಚಿಕಿತ್ಸೆ ನೀಡಲಾಗಿದೆ.",
    IncidentFromDate: "2026-07-05T13:45:00Z",
    IncidentToDate: "2026-07-05T13:50:00Z",
    InfoReceivedPSDate: "2026-07-05T14:10:00Z",
    Complainant: {
      ComplainantName: "Radha Krishnan",
      AgeYear: 48,
      Occupation: "Bank Executive",
      Religion: "Hindu",
      Caste: "Brahmin",
      Gender: "Female"
    },
    Victims: [
      { VictimName: "Radha Krishnan", AgeYear: 48, Gender: "Female", VictimPolice: false }
    ],
    Accused: [],
    ArrestSurrender: [],
    Chargesheet: null
  },
  {
    CaseMasterID: 5,
    CrimeNo: "104430006202600005",
    CaseNo: "202600005",
    CrimeRegisteredDate: "2026-07-22T18:00:00Z",
    PoliceStation: "Whitefield Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Heinous",
    CrimeMajorHead: "Cyber Crime",
    CrimeMinorHead: "Phishing",
    CaseStatus: "Under Investigation",
    latitude: LOCATION_COORDINATES.Whitefield.lat + 0.002,
    longitude: LOCATION_COORDINATES.Whitefield.lng - 0.001,
    BriefFacts: "IT professional in Whitefield duped of INR 5,00,000 via a fake electric bill payment message containing a phishing link. Clicking link installed remote desktop software (AnyDesk) and enabled unauthorized netbanking fund transfers.",
    BriefFactsKannada: "ವೈಟ್‌ಫೀಲ್ಡ್‌ನ ಐಟಿ ಉದ್ಯೋಗಿಯೊಬ್ಬರಿಗೆ ವಿದ್ಯುತ್ ಬಿಲ್ ಪಾವತಿಯ ನಕಲಿ ಲಿಂಕ್ ಕಳುಹಿಸಿ 5,00,000 ರೂ. ವಂಚಿಸಲಾಗಿದೆ. ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಿದಾಗ ಆ್ಯನಿಡೆಸ್ಕ್ ಆಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿ ನೆಟ್‌ಬ್ಯಾಂಕಿಂಗ್ ಮೂಲಕ ಹಣ ವರ್ಗಾವಣೆಯಾಗಿದೆ.",
    IncidentFromDate: "2026-07-22T10:00:00Z",
    IncidentToDate: "2026-07-22T11:30:00Z",
    InfoReceivedPSDate: "2026-07-22T16:00:00Z",
    Complainant: {
      ComplainantName: "Nitin Sharma",
      AgeYear: 29,
      Occupation: "Software Engineer",
      Religion: "Hindu",
      Caste: "General",
      Gender: "Male"
    },
    Victims: [
      { VictimName: "Nitin Sharma", AgeYear: 29, Gender: "Male", VictimPolice: false }
    ],
    Accused: [ACCUSED_PROFILES.sanjay], // Linked to shell scheme
    ArrestSurrender: [],
    Chargesheet: null
  },
  {
    CaseMasterID: 11,
    CrimeNo: "104430006202600011",
    CaseNo: "202600011",
    CrimeRegisteredDate: "2026-07-12T16:40:00Z",
    PoliceStation: "Indiranagar Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Non-Heinous",
    CrimeMajorHead: "Theft",
    CrimeMinorHead: "Vehicle Theft",
    CaseStatus: "Under Investigation",
    latitude: LOCATION_COORDINATES.Indiranagar.lat - 0.004,
    longitude: LOCATION_COORDINATES.Indiranagar.lng - 0.002,
    BriefFacts: "Theft of a parked Royal Enfield Classic 350 motorcycle from Indiranagar 100 Feet Road. Key was left in the ignition by mistake. CCTV footage shows a young male suspect taking it.",
    BriefFactsKannada: "ಇಂದಿರಾನಗರ 100 ಅಡಿ ರಸ್ತೆಯಲ್ಲಿ ನಿಲ್ಲಿಸಿದ್ದ ರಾಯಲ್ ಎನ್‌ಫೀಲ್ಡ್ ಬುಲೆಟ್ ಮೋಟಾರ್ ಸೈಕಲ್ ಕಳುವಾಗಿದೆ. ಕೀ ಬೈಕ್‌ನಲ್ಲೇ ಮರೆತು ಬಿಟ್ಟಿದ್ದರಿಂದ ಕಳ್ಳತನ ಮಾಡಲು ಸುಲಭವಾಗಿದೆ ಎಂದು ಸಿಸಿಟಿವಿ ಮೂಲಕ ತಿಳಿದುಬಂದಿದೆ.",
    IncidentFromDate: "2026-07-12T14:00:00Z",
    IncidentToDate: "2026-07-12T14:30:00Z",
    InfoReceivedPSDate: "2026-07-12T16:00:00Z",
    Complainant: {
      ComplainantName: "Abhishek Gowda",
      AgeYear: 27,
      Occupation: "Product Designer",
      Religion: "Hindu",
      Caste: "Vokkaliga",
      Gender: "Male"
    },
    Victims: [
      { VictimName: "Abhishek Gowda", AgeYear: 27, Gender: "Male", VictimPolice: false }
    ],
    Accused: [],
    ArrestSurrender: [],
    Chargesheet: null
  },
  {
    CaseMasterID: 12,
    CrimeNo: "104430006202600012",
    CaseNo: "202600012",
    CrimeRegisteredDate: "2026-07-19T21:00:00Z",
    PoliceStation: "Indiranagar Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Heinous",
    CrimeMajorHead: "Violence",
    CrimeMinorHead: "Assault",
    CaseStatus: "Under Investigation",
    latitude: LOCATION_COORDINATES.Indiranagar.lat + 0.005,
    longitude: LOCATION_COORDINATES.Indiranagar.lng - 0.003,
    BriefFacts: "Brawl at a restaurant pub in Indiranagar. A group of rowdy elements assaulted the security staff and damaged property when denied entry after hours. Police person intervened, suffered minor bruising.",
    BriefFactsKannada: "ಇಂದಿರಾನಗರದ ಪಬ್ ಒಂದರಲ್ಲಿ ಗಲಾಟೆ ನಡೆದಿದೆ. ತಡರಾತ್ರಿ ಪಬ್ ಪ್ರವೇಶಿಸಲು ಅನುಮತಿ ನೀಡದಿದ್ದಕ್ಕೆ ಭದ್ರತಾ ಸಿಬ್ಬಂದಿ ಹಾಗೂ ತಡೆಯಲು ಬಂದ ಪೊಲೀಸ್ ಪೇದೆಯ ಮೇಲೆ ಹಲ್ಲೆ ಮಾಡಲಾಗಿದೆ.",
    IncidentFromDate: "2026-07-19T23:30:00Z",
    IncidentToDate: "2026-07-20T00:30:00Z",
    InfoReceivedPSDate: "2026-07-20T01:00:00Z",
    Complainant: {
      ComplainantName: "Constable Kumar",
      AgeYear: 31,
      Occupation: "Police Officer",
      Religion: "Hindu",
      Caste: "Lingayat",
      Gender: "Male"
    },
    Victims: [
      { VictimName: "Constable Kumar", AgeYear: 31, Gender: "Male", VictimPolice: true },
      { VictimName: "Nagaraj (Bouncer)", AgeYear: 35, Gender: "Male", VictimPolice: false }
    ],
    Accused: [
      {
        AccusedMasterID: 305,
        AccusedName: "Kariappa",
        AgeYear: 26,
        Gender: "Male",
        PersonID: "A20",
        RiskScore: { motivatedOffender: 80, targetSuitability: 50, absenceOfGuardian: 30, overall: 58 },
        RiskExplanation: "Repeat offender for public nuisance and violent assault. Strong anti-social history.",
        SocioDemographic: { age: 26, economicStressIndex: 70, urbanizationDensity: 90, criminalHistoryCount: 4 },
        ModusOperandi: "Alcohol-fueled public brawl. Uses physical threat and simple weapons.",
        IsMule: false,
        IsKingpin: false,
        PhoneNo: "+91 97746 88201"
      }
    ],
    ArrestSurrender: [
      {
        ArrestSurrenderID: 112,
        ArrestSurrenderDate: "2026-07-20",
        Location: "Indiranagar, Bengaluru",
        IO: "Inspector Shivakumar",
        Status: "Judicial Custody",
        IsAccused: true
      }
    ],
    Chargesheet: null
  },
  {
    CaseMasterID: 22,
    CrimeNo: "104430006202600022",
    CaseNo: "202600022",
    CrimeRegisteredDate: "2026-07-11T12:00:00Z",
    PoliceStation: "Jayanagar Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Non-Heinous",
    CrimeMajorHead: "Theft",
    CrimeMinorHead: "Shoplifting",
    CaseStatus: "Closed",
    latitude: LOCATION_COORDINATES.Jayanagar.lat - 0.004,
    longitude: LOCATION_COORDINATES.Jayanagar.lng - 0.003,
    BriefFacts: "Complainant reported theft of cosmetic items worth INR 8,000 from a boutique in Jayanagar 3rd Block. Accused was caught on CCTV slipping items into her purse. Reconciled and items returned.",
    BriefFactsKannada: "ಜಯನಗರ 3ನೇ ಬ್ಲಾಕ್‌ನ ಬುಟಿಕ್‌ನಲ್ಲಿ 8,00,000 ರೂ. ಮೌಲ್ಯದ ಸೌಂದರ್ಯವರ್ಧಕ ವಸ್ತುಗಳನ್ನು ಕಳವು ಮಾಡಲಾಗಿದೆ. ಸಿಸಿಟಿವಿ ಕ್ಯಾಮೆರಾದಲ್ಲಿ ಕಳ್ಳತನ ಮಾಡುತ್ತಿರುವುದು ದಾಖಲಾಗಿದೆ.",
    IncidentFromDate: "2026-07-11T11:00:00Z",
    IncidentToDate: "2026-07-11T11:30:00Z",
    InfoReceivedPSDate: "2026-07-11T11:45:00Z",
    Complainant: {
      ComplainantName: "Shruthi K",
      AgeYear: 29,
      Occupation: "Boutique Owner",
      Religion: "Hindu",
      Caste: "General",
      Gender: "Female"
    },
    Victims: [
      { VictimName: "Boutique Shruthi", AgeYear: 0, Gender: "Other", VictimPolice: false }
    ],
    Accused: [],
    ArrestSurrender: [],
    Chargesheet: {
      CSID: 503,
      csdate: "2026-07-14",
      cstype: "Chargesheet",
      IO: "PSI Umesh"
    }
  },
  {
    CaseMasterID: 23,
    CrimeNo: "104430006202600023",
    CaseNo: "202600023",
    CrimeRegisteredDate: "2026-07-22T06:00:00Z",
    PoliceStation: "Jayanagar Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Heinous",
    CrimeMajorHead: "Theft",
    CrimeMinorHead: "Housebreaking by Night",
    CaseStatus: "Under Investigation",
    latitude: LOCATION_COORDINATES.Jayanagar.lat + 0.001,
    longitude: LOCATION_COORDINATES.Jayanagar.lng + 0.002,
    BriefFacts: "Locked apartment in Jayanagar 5th block broken into during weekend night. Cash of INR 5,00,000 and diamonds worth INR 10,00,000 stolen. Power grid main line cut. M.O. strongly matches Munna Bhai (A7). Under heavy investigation.",
    BriefFactsKannada: "ಜಯನಗರ 5ನೇ ಬ್ಲಾಕ್‌ನ ಬೀಗ ಹಾಕಿದ ಅಪಾರ್ಟ್‌ಮೆಂಟ್‌ಗೆ ನುಗ್ಗಿ 5,00,000 ರೂ. ನಗದು ಹಾಗೂ 10,00,000 ರೂ. ಮೌಲ್ಯದ ವಜ್ರಾಭರಣಗಳನ್ನು ದೋಚಲಾಗಿದೆ. ಪವರ್ ಗ್ರಿಡ್ ಕತ್ತರಿಸಿರುವುದು ಮುನ್ನಾ ಭಾಯ್ (A7) ತಂತ್ರವನ್ನು ಹೋಲುತ್ತದೆ.",
    IncidentFromDate: "2026-07-21T23:00:00Z",
    IncidentToDate: "2026-07-22T04:00:00Z",
    InfoReceivedPSDate: "2026-07-22T05:30:00Z",
    Complainant: {
      ComplainantName: "Venkata Raman",
      AgeYear: 65,
      Occupation: "CPA",
      Religion: "Hindu",
      Caste: "Brahmin",
      Gender: "Male"
    },
    Victims: [
      { VictimName: "Venkata Raman", AgeYear: 65, Gender: "Male", VictimPolice: false }
    ],
    Accused: [ACCUSED_PROFILES.munna],
    ArrestSurrender: [],
    Chargesheet: null
  },
  {
    CaseMasterID: 30,
    CrimeNo: "104430006202600030",
    CaseNo: "202600030",
    CrimeRegisteredDate: "2026-07-14T10:00:00Z",
    PoliceStation: "Whitefield Police Station",
    CrimeCategory: "FIR",
    GravityOffence: "Heinous",
    CrimeMajorHead: "Cyber Crime",
    CrimeMinorHead: "Land Registry Scam",
    CaseStatus: "Under Investigation",
    latitude: LOCATION_COORDINATES.Whitefield.lat - 0.003,
    longitude: LOCATION_COORDINATES.Whitefield.lng + 0.004,
    BriefFacts: "Complainant duped of INR 45,00,000 by fraudsters who forged property land titles in Whitefield. Fake registry document presented with false government stamps. Funds routed to shell companies coordinated by Sanjay Dutt (A4).",
    BriefFactsKannada: "ನಕಲಿ ಭೂ ದಾಖಲೆಗಳನ್ನು ಸೃಷ್ಟಿಸಿ ವೈಟ್‌ಫೀಲ್ಡ್‌ನ ನಿವಾಸಿಯೊಬ್ಬರಿಗೆ 45,00,000 ರೂ. ವಂಚಿಸಲಾಗಿದೆ. ಸರ್ಕಾರದ ನಕಲಿ ಮುದ್ರೆಗಳನ್ನು ಬಳಸಲಾಗಿದೆ. ಈ ಹಣವು ಸಂಜಯ್ ದತ್ (A4) ಶೆಲ್ ಖಾತೆಗಳಿಗೆ ಹೋಗಿದೆ.",
    IncidentFromDate: "2026-06-10T11:00:00Z",
    IncidentToDate: "2026-07-10T18:00:00Z",
    InfoReceivedPSDate: "2026-07-14T09:00:00Z",
    Complainant: {
      ComplainantName: "Nagaraj Rao",
      AgeYear: 55,
      Occupation: "Real Estate Broker",
      Religion: "Hindu",
      Caste: "General",
      Gender: "Male"
    },
    Victims: [
      { VictimName: "Nagaraj Rao", AgeYear: 55, Gender: "Male", VictimPolice: false }
    ],
    Accused: [ACCUSED_PROFILES.sanjay],
    ArrestSurrender: [],
    Chargesheet: null
  }
];

// ----------------------------------------------------
// DYNAMIC MOCK DATABASE GENERATOR (TO GET 58 TOTAL FIRS: 13 base + 45 generated)
// ----------------------------------------------------

export const generateDatabase = (): FIR[] => {
  const db: FIR[] = [...BASE_FIRS];
  const stations = ["Koramangala Police Station", "Indiranagar Police Station", "Jayanagar Police Station", "Whitefield Police Station", "Majestic Police Station", "HSRLayout Police Station", "Malleshwaram Police Station"];
  const majorHeads = ["Cyber Crime", "Theft", "Robbery", "Violence", "Land Dispute"];
  const minorHeads: Record<string, string[]> = {
    "Cyber Crime": ["ATM Fraud", "Phishing", "Online Investment Scam", "Identity Theft"],
    "Theft": ["Housebreaking by Night", "Vehicle Theft", "Shoplifting", "Pickpocketing"],
    "Robbery": ["Chain Snatching", "ATM Mugging", "Highway Robbery"],
    "Violence": ["Assault", "Domestic Brawl", "Public Brawl"],
    "Land Dispute": ["Land Registry Scam", "Encroachment"]
  };
  const category = ["FIR", "UDR", "PAR", "Zero FIR"];
  const statuses = ["Under Investigation", "Charge Sheeted", "Closed"];
  const complainants = [
    { ComplainantName: "Venkatappa", AgeYear: 45, Occupation: "Agriculturist", Religion: "Hindu", Caste: "Vokkaliga", Gender: "Male" },
    { ComplainantName: "Ayesha Banu", AgeYear: 33, Occupation: "Tailor", Religion: "Muslim", Caste: "Syed", Gender: "Female" },
    { ComplainantName: "John D'Souza", AgeYear: 50, Occupation: "Manager", Religion: "Christian", Caste: "General", Gender: "Male" },
    { ComplainantName: "Srinivasa Murthy", AgeYear: 39, Occupation: "Govt Clerk", Religion: "Hindu", Caste: "Lingayat", Gender: "Male" },
    { ComplainantName: "Rajamma", AgeYear: 61, Occupation: "Retired Staff", Religion: "Hindu", Caste: "Kuruba", Gender: "Female" }
  ];

  // We need to generate 45 additional records (13 hand-crafted base + 45 generated = 58 total)
  let startCaseId = 40;
  for (let i = 0; i < 45; i++) {
    const station = stations[i % stations.length];
    const major = majorHeads[i % majorHeads.length];
    const minorList = minorHeads[major];
    const minor = minorList[i % minorList.length];
    const cat = category[i % category.length];
    const status = statuses[i % statuses.length];
    const complainant = complainants[i % complainants.length];
    
    // Coordinates
    const baseLocName = station.split(" ")[0] as keyof typeof LOCATION_COORDINATES;
    const baseLoc = LOCATION_COORDINATES[baseLocName] || LOCATION_COORDINATES.Koramangala;
    const lat = baseLoc.lat + (Math.random() - 0.5) * 0.01;
    const lng = baseLoc.lng + (Math.random() - 0.5) * 0.01;

    const caseId = startCaseId + i;
    const serial = String(caseId).padStart(5, '0');
    const crimeNo = `1044300062026${serial}`;
    const caseNo = `2026${serial}`;

    const isHeinous = ["Online Investment Scam", "Housebreaking by Night", "Highway Robbery", "Land Registry Scam"].includes(minor) ? "Heinous" as const : "Non-Heinous" as const;

    const brief = `Case registered under ${major} - ${minor} at ${station}. Complainant ${complainant.ComplainantName} reported a suspicious incident on ${2026}-07-${String((i % 24) + 1).padStart(2, '0')}. Total estimated loss/impact worth INR ${((i + 1) * 25000)}. Investigation in progress under IO Officer ${i % 2 === 0 ? "Inspector R. Swamy" : "PSI Patil"}.`;
    const briefKannada = `${station} ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ${major} - ${minor} ಪ್ರಕರಣ ದಾಖಲಾಗಿದೆ. ದೂರುದಾರರಾದ ${complainant.ComplainantName} ರವರು ವರದಿ ಮಾಡಿದಂತೆ ತನಿಖೆ ಮುಂದುವರೆದಿದೆ. ಒಟ್ಟು ಅಂದಾಜು ನಷ್ಟ ${((i + 1) * 25000)} ರೂ.ಗಳು.`;

    db.push({
      CaseMasterID: caseId,
      CrimeNo: crimeNo,
      CaseNo: caseNo,
      CrimeRegisteredDate: `2026-07-${String((i % 24) + 1).padStart(2, '0')}T10:00:00Z`,
      PoliceStation: station,
      CrimeCategory: cat,
      GravityOffence: isHeinous,
      CrimeMajorHead: major,
      CrimeMinorHead: minor,
      CaseStatus: status,
      latitude: lat,
      longitude: lng,
      BriefFacts: brief,
      BriefFactsKannada: briefKannada,
      IncidentFromDate: `2026-07-${String((i % 24) + 1).padStart(2, '0')}T08:00:00Z`,
      IncidentToDate: `2026-07-${String((i % 24) + 1).padStart(2, '0')}T09:30:00Z`,
      InfoReceivedPSDate: `2026-07-${String((i % 24) + 1).padStart(2, '0')}T09:45:00Z`,
      Complainant: complainant,
      Victims: [
        { VictimName: complainant.ComplainantName, AgeYear: complainant.AgeYear, Gender: complainant.Gender, VictimPolice: false }
      ],
      Accused: i % 3 === 0 ? [ACCUSED_PROFILES.rajesh] : i % 5 === 0 ? [ACCUSED_PROFILES.munna] : [],
      ArrestSurrender: i % 4 === 0 ? [
        {
          ArrestSurrenderID: 200 + i,
          ArrestSurrenderDate: `2026-07-${String((i % 24) + 2).padStart(2, '0')}`,
          Location: `${station.split(" ")[0]}, Bengaluru`,
          IO: i % 2 === 0 ? "Inspector R. Swamy" : "PSI Patil",
          Status: "Judicial Custody",
          IsAccused: true
        }
      ] : [],
      Chargesheet: status === "Charge Sheeted" ? {
        CSID: 600 + i,
        csdate: `2026-07-${String((i % 24) + 3).padStart(2, '0')}`,
        cstype: "Chargesheet",
        IO: i % 2 === 0 ? "Inspector R. Swamy" : "PSI Patil"
      } : null
    });
  }

  return db;
};

export const MOCK_FIR_DATABASE: FIR[] = generateDatabase();

// Helper to filter/mask PII
export const maskPII = (text: string): string => {
  // Simple regex masking of bank accounts, names, phone numbers
  // Matches phone numbers like +91 XXXXX XXXXX
  let masked = text.replace(/(\+91\s\d{2})\d{3}\s\d{5}/g, "$1*** *****");
  masked = masked.replace(/(\b\d{4})\d{4}(\d{3}\b)/g, "$1****$2"); // Bank account mask
  
  // Mask key suspect/victim names (e.g. Rajesh Kumar -> R***sh K**ar)
  const namesToMask = ["Rajesh Kumar", "Vikram Hegde", "Amit Shah", "Sanjay Dutt", "Priyadh Nair", "Munna Bhai", "Jagdish Rao", "Harish Murthy", "Venkatesh Prasad", "Sudha Murthy"];
  namesToMask.forEach(name => {
    const parts = name.split(" ");
    const maskedParts = parts.map(part => {
      if (part.length <= 2) return part;
      return part[0] + "*".repeat(part.length - 2) + part[part.length - 1];
    });
    const maskedName = maskedParts.join(" ");
    masked = masked.replace(new RegExp(name, 'gi'), maskedName);
  });
  
  return masked;
};

// ----------------------------------------------------
// GRAPH LINK GENERATOR FOR NETWORK GRAPH WORKSPACE
// ----------------------------------------------------

export interface GraphNode {
  id: string;
  label: string;
  type: 'fir' | 'suspect' | 'bank_account' | 'vehicle' | 'victim' | 'police_station';
  group?: string;
  val: number; // Size/weight of node
  details?: any;
}

export interface GraphLink {
  source: string;
  target: string;
  type: 'accused_in' | 'victim_in' | 'transacted_with' | 'owner_of' | 'parked_at' | 'associated_with';
  weight?: number;
}

export const getScenarioCrimeNos = (scenarioId: number, cases: FIR[]): string[] => {
  if (!cases || cases.length === 0) {
    if (scenarioId === 1) return ["104430006202600001", "104430006202600002"];
    if (scenarioId === 2) return ["104430006202600010"];
    if (scenarioId === 3) return ["104430006202600020", "104430006202600021", "104430006202600023"];
    return [];
  }
  
  if (scenarioId === 1) {
    const matched = cases.filter(c => c.CrimeMajorHead && c.CrimeMajorHead.toLowerCase() === 'economic offences');
    if (matched.length > 0) return matched.map(c => c.CrimeNo).slice(0, 3);
    return [cases[0]?.CrimeNo].filter(Boolean);
  }
  if (scenarioId === 2) {
    const matched = cases.filter(c => c.CrimeMajorHead && c.CrimeMajorHead.toLowerCase() === 'narcotic offences');
    if (matched.length > 0) return matched.map(c => c.CrimeNo).slice(0, 2);
    return [cases[1]?.CrimeNo].filter(Boolean);
  }
  if (scenarioId === 3) {
    const matched = cases.filter(c => c.CrimeMajorHead && c.CrimeMajorHead.toLowerCase() === 'crimes against property');
    if (matched.length > 0) return matched.map(c => c.CrimeNo).slice(0, 3);
    return [cases[2]?.CrimeNo].filter(Boolean);
  }
  return [];
};

export const getNetworkGraphData = (scenarioId: number | null, cases?: FIR[]): { nodes: GraphNode[], links: GraphLink[] } => {
  const nodesMap: Map<string, GraphNode> = new Map();
  const links: GraphLink[] = [];

  const addNode = (node: GraphNode) => {
    if (!nodesMap.has(node.id)) {
      nodesMap.set(node.id, node);
    }
  };

  // If cases is empty, fall back to the old static mock behavior
  if (!cases || cases.length === 0) {
    if (scenarioId === 1) {
      const fir1 = MOCK_FIR_DATABASE.find(f => f.CaseMasterID === 1)!;
      const fir2 = MOCK_FIR_DATABASE.find(f => f.CaseMasterID === 2)!;
      addNode({ id: fir1.CrimeNo, label: `FIR: ${fir1.CaseNo}`, type: 'fir', val: 12, details: fir1 });
      addNode({ id: fir2.CrimeNo, label: `FIR: ${fir2.CaseNo}`, type: 'fir', val: 12, details: fir2 });
      const rajesh = ACCUSED_PROFILES.rajesh;
      const vikram = ACCUSED_PROFILES.vikram;
      const amit = ACCUSED_PROFILES.amit;
      addNode({ id: `suspect-${rajesh.AccusedMasterID}`, label: rajesh.AccusedName, type: 'suspect', val: 15, details: rajesh });
      addNode({ id: `suspect-${vikram.AccusedMasterID}`, label: vikram.AccusedName, type: 'suspect', val: 20, details: vikram });
      addNode({ id: `suspect-${amit.AccusedMasterID}`, label: amit.AccusedName, type: 'suspect', val: 15, details: amit });
      const acc1 = MOCK_ACCOUNTS[0];
      const acc2 = MOCK_ACCOUNTS[1];
      addNode({ id: `bank-${acc1.AccountNo}`, label: `Bank: ${acc1.AccountNo}`, type: 'bank_account', val: 10, details: acc1 });
      addNode({ id: `bank-${acc2.AccountNo}`, label: `Bank: ${acc2.AccountNo}`, type: 'bank_account', val: 10, details: acc2 });
      const v1 = MOCK_VEHICLES[0];
      const v2 = MOCK_VEHICLES[2];
      addNode({ id: `vehicle-${v1.RegistrationNo}`, label: v1.RegistrationNo, type: 'vehicle', val: 10, details: v1 });
      addNode({ id: `vehicle-${v2.RegistrationNo}`, label: v2.RegistrationNo, type: 'vehicle', val: 10, details: v2 });
      links.push({ source: `suspect-${rajesh.AccusedMasterID}`, target: fir1.CrimeNo, type: 'accused_in' });
      links.push({ source: `suspect-${vikram.AccusedMasterID}`, target: fir1.CrimeNo, type: 'accused_in' });
      links.push({ source: `suspect-${amit.AccusedMasterID}`, target: fir2.CrimeNo, type: 'accused_in' });
      links.push({ source: `suspect-${vikram.AccusedMasterID}`, target: fir2.CrimeNo, type: 'accused_in' });
      links.push({ source: `suspect-${vikram.AccusedMasterID}`, target: `suspect-${rajesh.AccusedMasterID}`, type: 'associated_with' });
      links.push({ source: `suspect-${vikram.AccusedMasterID}`, target: `suspect-${amit.AccusedMasterID}`, type: 'associated_with' });
      links.push({ source: `suspect-${rajesh.AccusedMasterID}`, target: `bank-${acc1.AccountNo}`, type: 'associated_with' });
      links.push({ source: `suspect-${amit.AccusedMasterID}`, target: `bank-${acc2.AccountNo}`, type: 'associated_with' });
      links.push({ source: `suspect-${vikram.AccusedMasterID}`, target: `vehicle-${v1.RegistrationNo}`, type: 'owner_of' });
      links.push({ source: `suspect-${rajesh.AccusedMasterID}`, target: `vehicle-${v2.RegistrationNo}`, type: 'owner_of' });
      links.push({ source: `vehicle-${v1.RegistrationNo}`, target: fir1.CrimeNo, type: 'associated_with' });
      links.push({ source: `vehicle-${v1.RegistrationNo}`, target: fir2.CrimeNo, type: 'associated_with' });
      links.push({ source: `vehicle-${v2.RegistrationNo}`, target: fir1.CrimeNo, type: 'associated_with' });
    } else if (scenarioId === 2) {
      const fir10 = MOCK_FIR_DATABASE.find(f => f.CaseMasterID === 10)!;
      addNode({ id: fir10.CrimeNo, label: `FIR: ${fir10.CaseNo}`, type: 'fir', val: 12, details: fir10 });
      const sanjay = ACCUSED_PROFILES.sanjay;
      const priyah = ACCUSED_PROFILES.priyah;
      addNode({ id: `suspect-${sanjay.AccusedMasterID}`, label: sanjay.AccusedName, type: 'suspect', val: 20, details: sanjay });
      addNode({ id: `suspect-${priyah.AccusedMasterID}`, label: priyah.AccusedName, type: 'suspect', val: 15, details: priyah });
      MOCK_ACCOUNTS.filter(a => a.AccountNo.startsWith("90876")).forEach(acc => {
        addNode({ id: `bank-${acc.AccountNo}`, label: acc.HolderName, type: 'bank_account', val: 14, details: acc });
      });
      links.push({ source: `suspect-${priyah.AccusedMasterID}`, target: fir10.CrimeNo, type: 'accused_in' });
      links.push({ source: `suspect-${sanjay.AccusedMasterID}`, target: fir10.CrimeNo, type: 'accused_in' });
      links.push({ source: `suspect-${priyah.AccusedMasterID}`, target: `bank-90876123450`, type: 'associated_with' });
      links.push({ source: `suspect-${sanjay.AccusedMasterID}`, target: `bank-90876123451`, type: 'associated_with' });
      links.push({ source: `suspect-${sanjay.AccusedMasterID}`, target: `bank-90876123452`, type: 'associated_with' });
      MOCK_TRANSACTIONS.forEach(txn => {
        links.push({ source: `bank-${txn.SenderAccount}`, target: `bank-${txn.ReceiverAccount}`, type: 'transacted_with', weight: txn.Amount });
      });
    } else if (scenarioId === 3) {
      const fir20 = MOCK_FIR_DATABASE.find(f => f.CaseMasterID === 20)!;
      const fir21 = MOCK_FIR_DATABASE.find(f => f.CaseMasterID === 21)!;
      const fir23 = MOCK_FIR_DATABASE.find(f => f.CaseMasterID === 23)!;
      addNode({ id: fir20.CrimeNo, label: `FIR: ${fir20.CaseNo}`, type: 'fir', val: 12, details: fir20 });
      addNode({ id: fir21.CrimeNo, label: `FIR: ${fir21.CaseNo}`, type: 'fir', val: 12, details: fir21 });
      addNode({ id: fir23.CrimeNo, label: `FIR: ${fir23.CaseNo}`, type: 'fir', val: 12, details: fir23 });
      const munna = ACCUSED_PROFILES.munna;
      const jagdish = ACCUSED_PROFILES.jagdish;
      addNode({ id: `suspect-${munna.AccusedMasterID}`, label: munna.AccusedName, type: 'suspect', val: 20, details: munna });
      addNode({ id: `suspect-${jagdish.AccusedMasterID}`, label: jagdish.AccusedName, type: 'suspect', val: 15, details: jagdish });
      const v1 = MOCK_VEHICLES[1];
      addNode({ id: `vehicle-${v1.RegistrationNo}`, label: v1.RegistrationNo, type: 'vehicle', val: 10, details: v1 });
      links.push({ source: `suspect-${munna.AccusedMasterID}`, target: fir20.CrimeNo, type: 'accused_in' });
      links.push({ source: `suspect-${jagdish.AccusedMasterID}`, target: fir20.CrimeNo, type: 'accused_in' });
      links.push({ source: `suspect-${munna.AccusedMasterID}`, target: fir21.CrimeNo, type: 'accused_in' });
      links.push({ source: `suspect-${munna.AccusedMasterID}`, target: fir23.CrimeNo, type: 'accused_in' });
      links.push({ source: `suspect-${jagdish.AccusedMasterID}`, target: `vehicle-${v1.RegistrationNo}`, type: 'owner_of' });
      links.push({ source: `suspect-${munna.AccusedMasterID}`, target: `vehicle-${v1.RegistrationNo}`, type: 'associated_with' });
      links.push({ source: `vehicle-${v1.RegistrationNo}`, target: fir20.CrimeNo, type: 'associated_with' });
      links.push({ source: `suspect-${munna.AccusedMasterID}`, target: `suspect-${jagdish.AccusedMasterID}`, type: 'associated_with' });
    } else {
      const allFirs = BASE_FIRS;
      allFirs.forEach(fir => {
        addNode({ id: fir.CrimeNo, label: `FIR: ${fir.CaseNo}`, type: 'fir', val: 10, details: fir });
      });
      Object.values(ACCUSED_PROFILES).forEach(acc => {
        addNode({ id: `suspect-${acc.AccusedMasterID}`, label: acc.AccusedName, type: 'suspect', val: 16, details: acc });
      });
      MOCK_ACCOUNTS.slice(0, 4).forEach(acc => {
        addNode({ id: `bank-${acc.AccountNo}`, label: acc.HolderName, type: 'bank_account', val: 12, details: acc });
      });
      MOCK_VEHICLES.forEach(v => {
        addNode({ id: `vehicle-${v.RegistrationNo}`, label: v.RegistrationNo, type: 'vehicle', val: 10, details: v });
      });
      allFirs.forEach(fir => {
        fir.Accused.forEach(acc => {
          links.push({ source: `suspect-${acc.AccusedMasterID}`, target: fir.CrimeNo, type: 'accused_in' });
        });
      });
      links.push({ source: `suspect-202`, target: `suspect-201`, type: 'associated_with' });
      links.push({ source: `suspect-202`, target: `suspect-203`, type: 'associated_with' });
      links.push({ source: `suspect-204`, target: `suspect-205`, type: 'associated_with' });
      links.push({ source: `suspect-206`, target: `suspect-207`, type: 'associated_with' });
      links.push({ source: `suspect-201`, target: `bank-10984738491`, type: 'associated_with' });
      links.push({ source: `suspect-203`, target: `bank-40294827481`, type: 'associated_with' });
      links.push({ source: `suspect-205`, target: `bank-90876123450`, type: 'associated_with' });
      links.push({ source: `suspect-202`, target: `vehicle-KA-01-MJ-8821`, type: 'owner_of' });
      links.push({ source: `suspect-207`, target: `vehicle-KA-03-HL-4421`, type: 'owner_of' });
      links.push({ source: `suspect-201`, target: `vehicle-KA-05-PQ-9081`, type: 'owner_of' });
    }
    return { nodes: Array.from(nodesMap.values()), links };
  }

  // Build dynamically from cases
  let filteredCases = cases;
  if (scenarioId !== null) {
    const scenarioNos = getScenarioCrimeNos(scenarioId, cases);
    filteredCases = cases.filter(c => scenarioNos.includes(c.CrimeNo));
  }

  filteredCases.forEach((c) => {
    // Add FIR node
    addNode({
      id: c.CrimeNo,
      label: `FIR: ${c.CaseNo}`,
      type: 'fir',
      val: 12,
      details: c
    });

    // Add Complainant node
    if (c.Complainant && c.Complainant.ComplainantName) {
      const compId = `complainant-${c.CaseMasterID}`;
      addNode({
        id: compId,
        label: c.Complainant.ComplainantName,
        type: 'victim',
        val: 10,
        details: c.Complainant
      });
      links.push({ source: compId, target: c.CrimeNo, type: 'associated_with' });
    }

    // Add Victims
    if (c.Victims) {
      c.Victims.forEach((vic, idx) => {
        const vicId = `victim-${c.CaseMasterID}-${idx}`;
        addNode({
          id: vicId,
          label: vic.VictimName,
          type: 'victim',
          val: 10,
          details: vic
        });
        links.push({ source: vicId, target: c.CrimeNo, type: 'victim_in' });
      });
    }

    // Add Accused
    if (c.Accused) {
      c.Accused.forEach((acc) => {
        const accId = `suspect-${acc.AccusedMasterID}`;
        addNode({
          id: accId,
          label: acc.AccusedName,
          type: 'suspect',
          val: acc.IsKingpin ? 20 : 15,
          details: acc
        });
        links.push({ source: accId, target: c.CrimeNo, type: 'accused_in' });
      });
    }

    // Add Arrest/Surrender
    if (c.ArrestSurrender) {
      c.ArrestSurrender.forEach((arr) => {
        if (arr.IsAccused && arr.AccusedMasterID) {
          const accId = `suspect-${arr.AccusedMasterID}`;
          if (arr.Location) {
            const locId = `location-${arr.Location}`;
            addNode({
              id: locId,
              label: arr.Location,
              type: 'police_station',
              val: 10
            });
            links.push({ source: accId, target: locId, type: 'associated_with' });
            links.push({ source: locId, target: c.CrimeNo, type: 'associated_with' });
          }
        }
      });
    }
  });

  // Cross-link accused within same cases
  filteredCases.forEach((c) => {
    if (c.Accused && c.Accused.length > 1) {
      for (let i = 0; i < c.Accused.length; i++) {
        for (let j = i + 1; j < c.Accused.length; j++) {
          links.push({
            source: `suspect-${c.Accused[i].AccusedMasterID}`,
            target: `suspect-${c.Accused[j].AccusedMasterID}`,
            type: 'associated_with'
          });
        }
      }
    }
  });

  return { nodes: Array.from(nodesMap.values()), links };
};
