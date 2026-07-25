import { create } from 'zustand';
import { FIR, GraphNode, MOCK_FIR_DATABASE } from '@/data/crimeDatabase';

export type UserRole = 'Investigator' | 'Analyst' | 'Supervisor' | 'Policymaker';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  firCitations?: string[]; // Array of CrimeNo strings
}

interface FilterState {
  crimeType: string;
  severity: string;
  timeRange: string; // 'all' | 'day' | 'night'
}

interface CrimeStore {
  role: UserRole;
  language: 'EN' | 'KN';
  activeTab: 'network' | 'gis' | 'trail';
  activeScenario: number | null; // null = overall, 1 = ATM Syndicate, 2 = Shell Account, 3 = Burglar Repeat Offenders
  selectedNode: GraphNode | null;
  selectedFIR: FIR | null;
  messages: ChatMessage[];
  ttsActive: boolean;
  filters: FilterState;
  
  // Dynamic Live Database
  cases: FIR[];
  fetchCases: () => Promise<void>;
  
  // Authentication States
  isAuthenticated: boolean;
  currentUser: { name: string; badgeId: string; role: UserRole } | null;

  // Setters
  setRole: (role: UserRole) => void;
  setLanguage: (lang: 'EN' | 'KN') => void;
  setActiveTab: (tab: 'network' | 'gis' | 'trail') => void;
  setActiveScenario: (scenarioId: number | null) => void;
  setSelectedNode: (node: GraphNode | null) => void;
  setSelectedFIR: (fir: FIR | null) => void;
  addMessage: (text: string, sender: 'user' | 'ai', firCitations?: string[]) => void;
  clearChat: () => void;
  setTtsActive: (active: boolean) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  loginUser: (badgeId: string, role: UserRole, name: string) => void;
  logoutUser: () => void;
  resetAll: () => void;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-init',
    sender: 'ai',
    text: "Welcome to KAVACH (Knowledge-Augmented Visual & Analytics Crime Hub). Under Investigator Clearance Level, access is granted. Choose a scenario or query the system using text or speech in English/Kannada.",
    timestamp: "SYSTEM RECON",
  }
];

export const useCrimeStore = create<CrimeStore>((set) => ({
  role: 'Investigator',
  language: 'EN',
  activeTab: 'network',
  activeScenario: null,
  selectedNode: null,
  selectedFIR: null,
  messages: INITIAL_MESSAGES,
  ttsActive: false,
  filters: {
    crimeType: 'all',
    severity: 'all',
    timeRange: 'all',
  },
  
  // Dynamic Cases State
  cases: [],
  fetchCases: async () => {
    try {
      const response = await fetch('http://localhost:8000/api/cases');
      if (response.ok) {
        const data = await response.json();
        set({ cases: data });
      } else {
        set({ cases: MOCK_FIR_DATABASE });
      }
    } catch (error) {
      console.warn("FastAPI offline. Falling back to local mock crime database.", error);
      set({ cases: MOCK_FIR_DATABASE });
    }
  },
  
  // Auth initial state
  isAuthenticated: false,
  currentUser: null,

  setRole: (role) => set({ role }),
  setLanguage: (language) => set({ language }),
  setActiveTab: (activeTab) => set({ activeTab }),
  
  setActiveScenario: (activeScenario) => set((state) => {
    // When switching scenarios, reset selection & filters, load initial dialogue
    let introText = '';
    let citations: string[] = [];
    if (activeScenario === 1) {
      introText = "Scenario 1 Initialized: Organized ATM Fraud Syndicate in Koramangala. Investigating multiple card skimming complaints linking Rajesh Kumar (A1), Vikram Hegde (A2), and Amit Shah (A3). Suspect vehicle Swift KA-01-MJ-8821. Refer to [FIR: 104430006202600001] and [FIR: 104430006202600002] for facts.";
      citations = ["104430006202600001", "104430006202600002"];
    } else if (activeScenario === 2) {
      introText = "Scenario 2 Initialized: Cross-Border Cyber Shell Account Money Trail. Investigating Online Crypto Investment fraud reported in [FIR: 104430006202600010]. High-volume transfers traced from victim Harish Murthy to mule Priyadh Nair (A5), immediately routed through shell layers (Apex Shell, Global Trade) to Seychelles bank account.";
      citations = ["104430006202600010"];
    } else if (activeScenario === 3) {
      introText = "Scenario 3 Initialized: High-Risk Repeat Offenders in Jayanagar. Investigating a serial night housebreaking pattern. Gold and cash stolen from locked premises. Modus operandi details cut power grids and disabled surveillance. Munna Bhai (A7) is primary suspect. Accomplice Jagdish Rao (A8) apprehended. Reference cases: [FIR: 104430006202600020], [FIR: 104430006202600021] and [FIR: 104430006202600023].";
      citations = ["104430006202600020", "104430006202600021", "104430006202600023"];
    } else {
      introText = "Command Center Workspace reset. Viewing aggregate crime database metrics. All 55 cases, suspects, and entities are loaded in the view.";
    }
    
    return {
      activeScenario,
      selectedNode: null,
      selectedFIR: null,
      activeTab: activeScenario === 2 ? 'trail' : activeScenario === 3 ? 'gis' : 'network', // Auto-switch relevant tab
      messages: [
        {
          id: `msg-scenario-${Date.now()}`,
          sender: 'ai',
          text: introText,
          timestamp: new Date().toLocaleTimeString(),
          firCitations: citations,
        }
      ]
    };
  }),

  setSelectedNode: (selectedNode) => set((state) => {
    // If it's a FIR node, automatically sync selectedFIR
    let extraUpdate = {};
    if (selectedNode && selectedNode.type === 'fir') {
      extraUpdate = { selectedFIR: selectedNode.details };
    }
    return { selectedNode, ...extraUpdate };
  }),

  setSelectedFIR: (selectedFIR) => set({ selectedFIR }),
  
  addMessage: (text, sender, firCitations) => set((state) => ({
    messages: [
      ...state.messages,
      {
        id: `msg-${Date.now()}`,
        sender,
        text,
        timestamp: new Date().toLocaleTimeString(),
        firCitations,
      }
    ]
  })),

  clearChat: () => set({ messages: [] }),
  setTtsActive: (ttsActive) => set({ ttsActive }),
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  
  loginUser: (badgeId, role, name) => set({
    isAuthenticated: true,
    currentUser: { badgeId, role, name },
    role: role
  }),

  logoutUser: () => set({
    isAuthenticated: false,
    currentUser: null,
    activeScenario: null,
    selectedNode: null,
    selectedFIR: null,
    messages: INITIAL_MESSAGES,
    filters: {
      crimeType: 'all',
      severity: 'all',
      timeRange: 'all',
    }
  }),

  resetAll: () => set({
    activeScenario: null,
    selectedNode: null,
    selectedFIR: null,
    messages: INITIAL_MESSAGES,
    filters: {
      crimeType: 'all',
      severity: 'all',
      timeRange: 'all',
    }
  }),
}));
