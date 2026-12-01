import { create } from 'zustand';
import { FIR, GraphNode, MOCK_FIR_DATABASE, getScenarioCrimeNos } from '@/data/crimeDatabase';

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
  // Signed token issued by POST /api/auth/login; sent as `Authorization: Bearer`.
  // Role is enforced server-side from this token, not from client state.
  token: string | null;

  // Setters
  setLanguage: (lang: 'EN' | 'KN') => void;
  setActiveTab: (tab: 'network' | 'gis' | 'trail') => void;
  setActiveScenario: (scenarioId: number | null) => void;
  setSelectedNode: (node: GraphNode | null) => void;
  setSelectedFIR: (fir: FIR | null) => void;
  addMessage: (text: string, sender: 'user' | 'ai', firCitations?: string[]) => void;
  clearChat: () => void;
  setTtsActive: (active: boolean) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  loginUser: (badgeId: string, role: UserRole, name: string, token?: string | null) => void;
  logoutUser: () => void;
  resetAll: () => void;
  /** Authorization header for FastAPI calls; empty when no signed token. */
  authHeader: () => Record<string, string>;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-init',
    sender: 'ai',
    text: "Welcome to KAVACH (Knowledge-Augmented Visual & Analytics Crime Hub). Under Investigator Clearance Level, access is granted. Choose a scenario or query the system using text or speech in English/Kannada.",
    timestamp: "SYSTEM RECON",
  }
];

export const getApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:8000';
    }
  }
  return 'https://kavach-backend-50044340370.development.catalystappsail.in';
};

export const useCrimeStore = create<CrimeStore>((set, get) => ({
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
      const response = await fetch(`${getApiBaseUrl()}/api/cases`, {
        headers: get().authHeader(),
      });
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
  token: null,

  // NOTE: `role` is informational for rendering only. Authorization is enforced
  // server-side from the signed token; `setRole` has been removed.
  setLanguage: (language) => set({ language }),
  setActiveTab: (activeTab) => set({ activeTab }),
  
  setActiveScenario: (activeScenario) => set((state) => {
    // When switching scenarios, reset selection & filters, load initial dialogue
    let introText = '';
    let citations: string[] = [];
    const dbCases = state.cases || [];
    
    if (activeScenario === 1) {
      citations = getScenarioCrimeNos(1, dbCases);
      const citeStr = citations.map(c => `[FIR: ${c}]`).join(" and ");
      introText = `Scenario 1 Initialized: Organized Crime Analytics. Investigating multiple economic/cheating offences. Primary cases: ${citeStr}. Modus operandi matches syndicate patterns.`;
    } else if (activeScenario === 2) {
      citations = getScenarioCrimeNos(2, dbCases);
      const citeStr = citations.map(c => `[FIR: ${c}]`).join(" and ");
      introText = `Scenario 2 Initialized: Cyber Shell / Narcotics Trail. Investigating suspect networks and illicit flows. Primary cases: ${citeStr}. Tracing immediate distribution points and target transactions.`;
    } else if (activeScenario === 3) {
      citations = getScenarioCrimeNos(3, dbCases);
      const citeStr = citations.map(c => `[FIR: ${c}]`).join(" and ");
      introText = `Scenario 3 Initialized: Repeat Property Offenders. Investigating burglary, theft, and trespass patterns. Primary cases: ${citeStr}. Analyzing physical surveillance and suspect associations.`;
    } else {
      introText = `Command Center Workspace reset. Viewing aggregate crime database metrics. All ${dbCases.length} cases, suspects, and entities are loaded in the view.`;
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
  
  loginUser: (badgeId, role, name, token = null) => set({
    isAuthenticated: true,
    currentUser: { badgeId, role, name },
    role: role,
    token: token ?? null,
  }),

  logoutUser: () => set({
    isAuthenticated: false,
    currentUser: null,
    token: null,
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

  authHeader: () => {
    const token = get().token;
    return token ? { Authorization: `Bearer ${token}` } : ({} as Record<string, string>);
  },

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
