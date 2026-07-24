'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useCrimeStore, ChatMessage } from '@/app/store/useCrimeStore';
import { queryMockLLM } from '@/data/mockLLM';
import { maskPII, MOCK_FIR_DATABASE } from '@/data/crimeDatabase';
import { Mic, MicOff, Volume2, VolumeX, Send, FileText, Globe, Trash2 } from 'lucide-react';
import jsPDF from 'jspdf';

// Extend Window interface for Web Speech API in TypeScript
interface SpeechWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

export default function LeftPanel() {
  const {
    role,
    language,
    ttsActive,
    messages,
    activeScenario,
    setLanguage,
    setTtsActive,
    addMessage,
    clearChat,
    setSelectedFIR,
    setSelectedNode,
    setActiveTab
  } = useCrimeStore();

  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const win = window as SpeechWindow;
      const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        
        rec.onstart = () => {
          setIsListening(true);
        };
        
        rec.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          handleSendMessage(transcript);
        };
        
        rec.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
        };
        
        rec.onend = () => {
          setIsListening(false);
        };
        
        recognitionRef.current = rec;
      }
    }
  }, [language]);

  // Speech Recognition Toggle
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please try Chrome/Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      // Set language code based on selected state
      recognitionRef.current.lang = language === 'KN' ? 'kn-IN' : 'en-US';
      recognitionRef.current.start();
    }
  };

  // Speak text using SpeechSynthesis
  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !ttsActive) return;
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    // Process text for speaking (remove brackets or custom markup)
    const speakableText = text.replace(/\[FIR:.*?\]/g, '').replace(/\[/g, '').replace(/\]/g, '');
    const utterance = new SpeechSynthesisUtterance(speakableText);
    
    if (language === 'KN') {
      utterance.lang = 'kn-IN';
      // Find Kannada voice if available
      const voices = window.speechSynthesis.getVoices();
      const knVoice = voices.find(voice => voice.lang.includes('kn') || voice.lang.includes('KN'));
      if (knVoice) utterance.voice = knVoice;
    } else {
      utterance.lang = 'en-US';
    }

    window.speechSynthesis.speak(utterance);
  };

  // Trigger speak when new AI messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.sender === 'ai' && ttsActive) {
        const textToSpeak = role === 'Analyst' ? maskPII(lastMessage.text) : lastMessage.text;
        speakText(textToSpeak);
      }
    }
  }, [messages, ttsActive, role]);

  const handleSendMessage = (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim()) return;

    // Add user message
    addMessage(messageText, 'user');
    if (!textToSend) setInput('');

    // Fetch Mock AI Response
    setTimeout(() => {
      const response = queryMockLLM(messageText, language);
      addMessage(response.text, 'ai', response.citations);
    }, 800);
  };

  // Handle Enter Key Press
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  // Click handler for [FIR Reference]
  const handleCitationClick = (citation: string) => {
    const cleanCitation = citation.replace(/[^0-9]/g, '');
    const foundFir = MOCK_FIR_DATABASE.find(f => f.CrimeNo === cleanCitation);
    
    if (foundFir) {
      setSelectedFIR(foundFir);
      // Select corresponding suspect if there is one
      if (foundFir.Accused && foundFir.Accused.length > 0) {
        setSelectedNode({
          id: `suspect-${foundFir.Accused[0].AccusedMasterID}`,
          label: foundFir.Accused[0].AccusedName,
          type: 'suspect',
          val: 15,
          details: foundFir.Accused[0]
        });
      }
      // Auto-switch tabs to map/network if relevant
      setActiveTab('gis');
    }
  };

  // Export Case File (PDF)
  const exportCaseFile = () => {
    const doc = new jsPDF();
    const isAnalyst = role === 'Analyst';
    
    doc.setFillColor(11, 15, 25); // Dark blue background for header
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("PROJECT KAVACH - CRIME DOSSIER", 14, 18);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(56, 189, 248); // Cyan indicator
    doc.text(`CONFIDENTIALITY CLEARANCE: LEVEL - ${role.toUpperCase()}`, 14, 26);
    doc.setTextColor(255, 255, 255);
    doc.text(`Generated: ${new Date().toLocaleString()} | Grid Link: ACTIVE`, 14, 34);

    let y = 50;
    
    // Scenario details
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("ACTIVE INVESTIGATION BRIEFING", 14, y);
    y += 8;
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    let scenarioText = "Workspace: General Database View (All 55 Case Files Loaded)";
    if (activeScenario === 1) scenarioText = "Scenario: Organized ATM Fraud Syndicate in Koramangala (Rajesh Kumar, Vikram Hegde)";
    if (activeScenario === 2) scenarioText = "Scenario: Cross-Border Cyber Shell Account Money Trail (Sanjay Dutt, Priyadh Nair)";
    if (activeScenario === 3) scenarioText = "Scenario: High-Risk Repeat Burglary Syndicate in Jayanagar (Munna Bhai)";
    
    doc.text(scenarioText, 14, y);
    y += 12;

    // Chat session details
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("INTELLIGENCE CHAT LOG SUMMARY", 14, y);
    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    
    messages.forEach((msg) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      
      const senderPrefix = msg.sender === 'user' ? "Investigator: " : "KAVACH AI: ";
      doc.setFont("helvetica", "bold");
      doc.text(senderPrefix, 14, y);
      
      doc.setFont("helvetica", "normal");
      const textToRender = isAnalyst ? maskPII(msg.text) : msg.text;
      
      // Split text to fit page width
      const splitText = doc.splitTextToSize(textToRender, 180);
      doc.text(splitText, 38, y);
      y += (splitText.length * 5) + 3;
    });

    doc.save(`KAVACH_Case_Dossier_${Date.now()}.pdf`);
  };

  // Helper to parse brackets [FIR: 10443...] into clickable buttons
  const renderMessageText = (text: string) => {
    const displayedText = role === 'Analyst' ? maskPII(text) : text;
    
    // Regex matches [FIR: 104430006202600001] style
    const regex = /(\[FIR:\s*\d+\])/g;
    const parts = displayedText.split(regex);

    return parts.map((part, index) => {
      if (regex.test(part)) {
        const citationVal = part.replace(/[\[\]]/g, '').replace('FIR:', '').trim();
        return (
          <button
            key={index}
            onClick={() => handleCitationClick(citationVal)}
            className="mx-1 px-2 py-0.5 text-xs font-semibold rounded bg-cyan-500/20 text-neon-cyan hover:bg-cyan-500/40 border border-cyan-500/30 transition-all cursor-pointer inline-flex items-center gap-1"
          >
            <FileText className="w-3 h-3" />
            FIR: {citationVal.slice(-5)}
          </button>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="w-full lg:w-96 flex flex-col h-full bg-slate-900 border-r border-slate-800 relative z-10">
      {/* Panel Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-neon-cyan animate-pulse" />
          <h2 className="text-sm font-semibold tracking-wider text-slate-300 uppercase">
            Crime Intel Chat
          </h2>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Language Selector */}
          <button
            onClick={() => setLanguage(language === 'EN' ? 'KN' : 'EN')}
            className="px-2 py-1 text-xs font-bold rounded border border-slate-700 bg-slate-800 text-slate-300 hover:text-neon-cyan hover:border-neon-cyan transition-all flex items-center gap-1 cursor-pointer"
          >
            <Globe className="w-3 h-3" />
            {language}
          </button>
          
          {/* TTS Toggle */}
          <button
            onClick={() => setTtsActive(!ttsActive)}
            className={`p-1.5 rounded transition-all cursor-pointer ${
              ttsActive 
                ? 'bg-cyan-500/20 text-neon-cyan border border-cyan-500/30' 
                : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
            }`}
            title="Toggle Text-to-Speech"
          >
            {ttsActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          
          {/* Clear chat */}
          <button
            onClick={clearChat}
            className="p-1.5 rounded bg-slate-800 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-500/30 transition-all cursor-pointer"
            title="Clear Chat Logs"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Log area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 bg-slate-950/40">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col max-w-[85%] ${
              msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
            }`}
          >
            <span className="text-[10px] text-slate-500 mb-1 px-1">
              {msg.sender === 'user' ? 'Investigator' : 'KAVACH AI'} • {msg.timestamp}
            </span>
            <div
              className={`p-3 rounded-lg text-sm leading-relaxed border ${
                msg.sender === 'user'
                  ? 'bg-slate-800 border-slate-700 text-slate-200 rounded-tr-none'
                  : 'bg-slate-900/90 border-slate-800/80 text-slate-300 rounded-tl-none glow-cyan/10'
              }`}
            >
              {msg.sender === 'user' ? msg.text : renderMessageText(msg.text)}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Mic visualizer display when listening */}
      {isListening && (
        <div className="px-4 py-2 bg-rose-500/10 border-t border-rose-500/20 text-neon-rose text-xs flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 pulse-mic" />
            <span>Listening in {language === 'KN' ? 'Kannada' : 'English'}... Speak now</span>
          </div>
          <button 
            onClick={() => setIsListening(false)} 
            className="text-[10px] uppercase font-bold text-slate-400 hover:text-white"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Chat input controls */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/80 space-y-3">
        <div className="flex gap-2">
          {/* Voice Input Mic Button */}
          <button
            onClick={toggleListening}
            className={`p-3 rounded-lg border transition-all cursor-pointer ${
              isListening
                ? 'bg-rose-500/20 border-rose-500 text-neon-rose pulse-mic'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title="Speech Input (Voice recognition)"
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={language === 'KN' ? "ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಲು ಮೈಕ್ ಬಳಸಿ..." : "Type request or use mic to speak..."}
            className="flex-1 px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-neon-cyan transition-all text-sm"
          />
          
          <button
            onClick={() => handleSendMessage()}
            className="p-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-all cursor-pointer border border-cyan-500/40 hover:glow-cyan flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons */}
        <button
          onClick={exportCaseFile}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-neon-cyan border border-slate-700 hover:border-neon-cyan/40 rounded-lg text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer shadow-md"
        >
          <FileText className="w-4 h-4" />
          Export Case Dossier (PDF)
        </button>
      </div>
    </div>
  );
}
