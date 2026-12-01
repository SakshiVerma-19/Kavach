'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useCrimeStore, getApiBaseUrl } from '@/app/store/useCrimeStore';
import { queryOfflineFallback } from '@/data/offlineFallback';
import { maskPII } from '@/data/crimeDatabase';
import { Mic, MicOff, Volume2, VolumeX, Send, FileText, Globe, Trash2, Info, X } from 'lucide-react';
import jsPDF from 'jspdf';

interface SpeechWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

interface LeftPanelProps {
  isCollapsed?: boolean;
}

export default function LeftPanel({ isCollapsed = false }: LeftPanelProps) {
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
    setActiveTab,
    cases
  } = useCrimeStore();

  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  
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

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please try Chrome/Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.lang = language === 'KN' ? 'kn-IN' : 'en-US';
      recognitionRef.current.start();
    }
  };

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !ttsActive) return;
    
    window.speechSynthesis.cancel();
    const speakableText = text.replace(/\[FIR:.*?\]/g, '').replace(/\[/g, '').replace(/\]/g, '');
    const utterance = new SpeechSynthesisUtterance(speakableText);
    
    if (language === 'KN') {
      utterance.lang = 'kn-IN';
      const voices = window.speechSynthesis.getVoices();
      const knVoice = voices.find(voice => voice.lang.includes('kn') || voice.lang.includes('KN'));
      if (knVoice) utterance.voice = knVoice;
    } else {
      utterance.lang = 'en-US';
    }

    window.speechSynthesis.speak(utterance);
  };

  // Speak text on new message
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.sender === 'ai' && ttsActive) {
        const textToSpeak = role === 'Analyst' ? maskPII(lastMessage.text) : lastMessage.text;
        speakText(textToSpeak);
      }
    }
  }, [messages, ttsActive, role]);

  const handleSendMessage = async (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim()) return;

    addMessage(messageText, 'user');
    if (!textToSend) setInput('');

    try {
      const response = await fetch(`${getApiBaseUrl()}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Signed token; role enforced + PII masked server-side.
          ...useCrimeStore.getState().authHeader(),
        },
        body: JSON.stringify({ query: messageText, language })
      });
      if (response.ok) {
        const data = await response.json();
        addMessage(data.text, 'ai', data.citations);
      } else {
        const fallback = queryOfflineFallback(messageText, language, cases);
        addMessage(fallback.text, 'ai', fallback.citations);
      }
    } catch (error) {
      console.warn("FastAPI chat offline. Falling back to local rule-based queryOfflineFallback.", error);
      const fallback = queryOfflineFallback(messageText, language, cases);
      addMessage(fallback.text, 'ai', fallback.citations);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const handleCitationClick = (cleanCitation: string) => {
    const foundFir = cases.find(f => f.CrimeNo === cleanCitation);
    
    if (foundFir) {
      setSelectedFIR(foundFir);
      if (foundFir.Accused && foundFir.Accused.length > 0) {
        setSelectedNode({
          id: `suspect-${foundFir.Accused[0].AccusedMasterID}`,
          label: foundFir.Accused[0].AccusedName,
          type: 'suspect',
          val: 15,
          details: foundFir.Accused[0]
        });
      }
      setActiveTab('gis');
    }
  };

  const exportCaseFile = () => {
    const doc = new jsPDF();
    const isAnalyst = role === 'Analyst';
    
    doc.setFillColor(241, 245, 249); // Light grey header
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(15, 23, 42); // Dark slate
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("PROJECT KAVACH - CRIME DOSSIER", 14, 18);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(2, 132, 199); // Sky Blue
    doc.text(`CONFIDENTIALITY CLEARANCE: LEVEL - ${role.toUpperCase()}`, 14, 26);
    doc.setTextColor(71, 85, 105);
    doc.text(`Generated: ${new Date().toLocaleString()} | Grid Link: ACTIVE`, 14, 34);

    let y = 50;
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("ACTIVE INVESTIGATION BRIEFING", 14, y);
    y += 8;
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    let scenarioText = `Workspace: General Database View (All ${cases.length} Case Files Loaded)`;
    if (activeScenario === 1) scenarioText = "Scenario: Organized ATM Fraud Syndicate in Koramangala (Rajesh Kumar, Vikram Hegde)";
    if (activeScenario === 2) scenarioText = "Scenario: Cross-Border Cyber Shell Account Money Trail (Sanjay Dutt, Priyadh Nair)";
    if (activeScenario === 3) scenarioText = "Scenario: High-Risk Repeat Burglary Syndicate in Jayanagar (Munna Bhai)";
    
    doc.text(scenarioText, 14, y);
    y += 12;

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
      let textToRender = isAnalyst ? maskPII(msg.text) : msg.text;
      // Strip out markdown bold/italic asterisks
      textToRender = textToRender.replace(/\*\*/g, '').replace(/\*/g, '');
      
      const splitText = doc.splitTextToSize(textToRender, 158);
      doc.text(splitText, 38, y);
      y += (splitText.length * 5) + 3;
    });

    doc.save(`KAVACH_Case_Dossier_${Date.now()}.pdf`);
  };

  const renderMessageText = (text: string) => {
    const displayedText = role === 'Analyst' ? maskPII(text) : text;
    const regex = /(\[FIR:\s*\d+\])/g;
    const parts = displayedText.split(regex);

    return parts.map((part, index) => {
      if (regex.test(part)) {
        const citationVal = part.replace(/[\[\]]/g, '').replace('FIR:', '').trim();
        return (
          <button
            key={`cit-${index}`}
            onClick={() => handleCitationClick(citationVal)}
            className="mx-1 px-2 py-0.5 text-[10px] font-semibold rounded bg-sky-100 hover:bg-sky-200 text-sky-700 border border-sky-300/40 transition-all cursor-pointer inline-flex items-center gap-1 align-middle"
          >
            <FileText className="w-3.5 h-3.5" />
            FIR: {citationVal.slice(-5)}
          </button>
        );
      }
      
      const boldRegex = /(\*\*.*?\*\*)/g;
      const subParts = part.split(boldRegex);
      return (
        <span key={`text-${index}`}>
          {subParts.map((subPart, subIndex) => {
            if (boldRegex.test(subPart)) {
              const cleanBoldText = subPart.replace(/\*\*/g, '');
              return <strong key={subIndex} className="font-extrabold text-slate-800">{cleanBoldText}</strong>;
            }
            return subPart;
          })}
        </span>
      );
    });
  };

  // Render Squeezed (Collapsed) View
  if (isCollapsed) {
    return (
      <div className="w-full h-full bg-white border-r border-slate-200 flex flex-col items-center py-6 gap-6 select-none shadow-sm z-10">
        <Globe className="w-5 h-5 text-sky-600 animate-pulse" />
        <div className="flex-1 flex items-center justify-center">
          <span className="transform -rotate-90 whitespace-nowrap text-slate-400 font-extrabold uppercase tracking-widest text-[10px]">
            Conversational Intel
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full lg:w-96 flex flex-col h-full bg-white border-r border-slate-200 relative z-10 shadow-sm">
      {/* Panel Header */}
      <div className="p-4 border-b border-slate-200 bg-white/95 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold tracking-widest text-slate-700 uppercase">
            Crime Intel Chat
          </h2>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Help Button */}
          <div className="relative">
            <button
              onMouseEnter={() => setShowHelp(true)}
              onMouseLeave={() => setShowHelp(false)}
              className="p-1.5 rounded bg-slate-50 border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer flex items-center justify-center"
              title="Panel Scope Information"
            >
              <Info className="w-4 h-4" />
            </button>
            {showHelp && (
              <div className="absolute right-0 top-9 z-30 w-72 p-3.5 bg-white border border-slate-200 text-slate-700 rounded-lg shadow-xl animate-fade-in text-xs font-semibold leading-relaxed pointer-events-none">
                <span className="font-bold text-sky-700 uppercase text-[9px] tracking-wider block mb-1">
                  Panel Capability: Conversational Intel
                </span>
                Allows law enforcement officers to query the database using text or voice in English and Kannada. Clickable references (e.g. <code>[FIR: 00001]</code>) sync with map and network workspaces instantly.
              </div>
            )}
          </div>

          {/* Language Selector */}
          <button
            onClick={() => setLanguage(language === 'EN' ? 'KN' : 'EN')}
            className="px-2 py-1 text-[10px] font-bold rounded border border-slate-200 bg-slate-50 text-slate-600 hover:text-sky-600 hover:border-sky-500 transition-all flex items-center gap-1 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            {language}
          </button>
          
          {/* TTS Toggle */}
          <button
            onClick={() => setTtsActive(!ttsActive)}
            className={`p-1.5 rounded transition-all cursor-pointer border ${
              ttsActive 
                ? 'bg-sky-100 border-sky-300 text-sky-700' 
                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
            }`}
          >
            {ttsActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          
          {/* Clear */}
          <button
            onClick={clearChat}
            className="p-1.5 rounded bg-slate-50 border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-300 transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chat Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 bg-slate-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col max-w-[85%] ${
              msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
            }`}
          >
            <span className="text-[10px] text-slate-400 mb-1 px-1 font-mono">
              {msg.sender === 'user' ? 'Investigator' : 'KAVACH AI'} • {msg.timestamp}
            </span>
            <div
              className={`p-3 rounded-xl text-[15px] leading-relaxed font-semibold border whitespace-pre-line ${
                msg.sender === 'user'
                  ? 'bg-sky-500/10 border-sky-100 text-slate-800 rounded-tr-none'
                  : 'bg-white border-slate-200 text-slate-700 rounded-tl-none shadow-sm'
              }`}
            >
              {msg.sender === 'user' ? msg.text : renderMessageText(msg.text)}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Mic listening banner */}
      {isListening && (
        <div className="px-4 py-2 bg-rose-50 border-t border-rose-100 text-rose-600 text-[11px] flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 pulse-mic" />
            <span>Listening in {language === 'KN' ? 'Kannada' : 'English'}... Speak now</span>
          </div>
          <button onClick={() => setIsListening(false)} className="text-[9px] uppercase font-bold text-slate-400 hover:text-slate-600">
            Cancel
          </button>
        </div>
      )}

      {/* Input panel controls */}
      <div className="p-4 border-t border-slate-200 bg-white space-y-3 shadow-md">
        <div className="flex gap-2">
          {/* Mic */}
          <button
            onClick={toggleListening}
            className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
              isListening
                ? 'bg-rose-500 border-rose-600 text-white pulse-mic'
                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
            title="Speech Voice Input"
          >
            {isListening ? <MicOff className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
          </button>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={language === 'KN' ? "ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಲು ಮೈಕ್ ಬಳಸಿ..." : "Type request or speak..."}
            className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white transition-all text-sm"
          />
          
          <button
            onClick={() => handleSendMessage()}
            className="p-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition-all cursor-pointer border border-sky-600 flex items-center justify-center shadow-sm"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* PDF Export */}
        <button
          onClick={exportCaseFile}
          className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-800 border border-slate-200 hover:border-slate-300 rounded-lg text-xs font-bold tracking-wider uppercase transition-all cursor-pointer shadow-sm"
        >
          <FileText className="w-3.5 h-3.5" />
          Export Case Dossier (PDF)
        </button>
      </div>
    </div>
  );
}
