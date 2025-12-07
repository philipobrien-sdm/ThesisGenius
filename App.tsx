import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, Sender, ReflectionNote, GrowthMetrics, JournalEntry, ViewMode, ChatSession, ScratchpadEntry } from './types';
import { sendMessageToCoach, extractReflectionData, MetricSelfCheck, analyzeJournalForMetrics } from './services/geminiService';
import { generateHtmlPortfolio } from './services/exportService';
import ChatInterface from './components/ChatInterface';
import MetricsDashboard from './components/MetricsDashboard';
import JournalManager from './components/JournalManager';
import Scratchpad from './components/Scratchpad';
import ConfirmationModal from './components/ConfirmationModal';
import AboutModal from './components/AboutModal';
import { MessageSquare, LayoutDashboard, BookText, GraduationCap, Database, RefreshCcw, Download, Upload, FileCode, Info, StickyNote } from 'lucide-react';
import { DEMO_SESSIONS, DEMO_METRICS, DEMO_NOTES, DEMO_JOURNALS } from './data/demoData';

const INITIAL_METRICS: GrowthMetrics = {
  researchQuestionClarity: 1,
  projectPlanning: 1,
  timeManagement: 2,
  reflectionDepth: 1,
  litReviewUnderstanding: 1,
  methodologicalConfidence: 1,
  technicalSkills: 1,
  emotionalResilience: 3,
  problemSolving: 2,
  communicationClarity: 2,
};

function App() {
  const [view, setView] = useState<ViewMode>('CHAT');
  
  // New State: Sessions instead of flat history
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  
  // New State: Pending session for journal generation (orchestration between Chat and Journal tabs)
  const [pendingJournalSessionId, setPendingJournalSessionId] = useState<string | null>(null);

  const [reflectionNotes, setReflectionNotes] = useState<ReflectionNote[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState<GrowthMetrics>(INITIAL_METRICS);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [scratchpadEntries, setScratchpadEntries] = useState<ScratchpadEntry[]>([]);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modal State
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    isDestructive: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    isDestructive: false
  });

  // Load from local storage on mount with migration logic
  useEffect(() => {
    const storedSessions = localStorage.getItem('thesis_sessions');
    const storedNotes = localStorage.getItem('thesis_notes');
    const storedMetrics = localStorage.getItem('thesis_metrics');
    const storedJournals = localStorage.getItem('thesis_journals');
    const storedScratchpad = localStorage.getItem('thesis_scratchpad');
    
    // Legacy support: check for old 'thesis_chat'
    const legacyChat = localStorage.getItem('thesis_chat');

    if (storedSessions) {
      const parsedSessions = JSON.parse(storedSessions);
      setSessions(parsedSessions);
      // Set most recent session as active
      if (parsedSessions.length > 0) {
         setActiveSessionId(parsedSessions[0].id);
      }
    } else if (legacyChat) {
      // Migrate legacy chat to a session
      const legacyMessages = JSON.parse(legacyChat, (key, value) => key === 'timestamp' ? new Date(value) : value);
      const newSession: ChatSession = {
        id: crypto.randomUUID(),
        title: 'Archived History',
        messages: legacyMessages,
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString()
      };
      setSessions([newSession]);
      setActiveSessionId(newSession.id);
    } else {
      // Start with one empty session if nothing exists
      createNewSession();
    }

    if (storedNotes) setReflectionNotes(JSON.parse(storedNotes));
    if (storedMetrics) setCurrentMetrics(JSON.parse(storedMetrics));
    if (storedJournals) setJournalEntries(JSON.parse(storedJournals));
    if (storedScratchpad) setScratchpadEntries(JSON.parse(storedScratchpad));

    setIsInitialized(true);
  }, []);

  // Save to local storage on change
  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem('thesis_sessions', JSON.stringify(sessions));
    localStorage.setItem('thesis_notes', JSON.stringify(reflectionNotes));
    localStorage.setItem('thesis_metrics', JSON.stringify(currentMetrics));
    localStorage.setItem('thesis_journals', JSON.stringify(journalEntries));
    localStorage.setItem('thesis_scratchpad', JSON.stringify(scratchpadEntries));
  }, [sessions, reflectionNotes, currentMetrics, journalEntries, scratchpadEntries, isInitialized]);

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: crypto.randomUUID(),
      title: 'New Session',
      messages: [],
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString()
    };
    setSessions(prev => [newSession, ...prev]); // Add to top
    setActiveSessionId(newSession.id);
  };

  const deleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeSessionId === id) {
      setActiveSessionId(null);
    }
  };

  const renameSession = (id: string, newTitle: string) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, title: newTitle } : s));
  };

  const handleSendMessage = async (text: string) => {
    if (!activeSessionId) return;

    setIsProcessing(true);
    
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      sender: Sender.USER,
      text,
      timestamp: new Date()
    };

    // Optimistic Update
    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          messages: [...s.messages, userMsg],
          lastModified: new Date().toISOString()
        };
      }
      return s;
    }));

    try {
      // Retrieve current session history for context
      const currentSession = sessions.find(s => s.id === activeSessionId);
      const history = currentSession ? [...currentSession.messages, userMsg] : [userMsg];

      const aiResponseText = await sendMessageToCoach(history, text);
      
      const aiMsg: ChatMessage = {
        id: crypto.randomUUID(),
        sender: Sender.AI,
        text: aiResponseText,
        timestamp: new Date()
      };
      
      // Update with AI response
      setSessions(prev => prev.map(s => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            messages: [...s.messages, aiMsg],
            lastModified: new Date().toISOString()
          };
        }
        return s;
      }));

      // Background Processing
      const extraction = await extractReflectionData(text, aiResponseText);
      
      const newNote: ReflectionNote = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        ...extraction
      };

      setReflectionNotes(prev => [...prev, newNote]);
      
      if (extraction.metrics_snapshot) {
        setCurrentMetrics(extraction.metrics_snapshot);
      }

    } catch (error) {
      console.error("Pipeline error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateJournalFromChat = (sessionId: string) => {
      setPendingJournalSessionId(sessionId);
      setView('JOURNALS');
      // If the session isn't active, make it active (optional, but good UX)
      setActiveSessionId(sessionId);
  };

  const handleAnalyzeJournal = async (content: string, selfChecks: MetricSelfCheck[]) => {
      // Analyze the manual entry to update metrics
      try {
          const extraction = await analyzeJournalForMetrics(content, selfChecks);
          
          const newNote: ReflectionNote = {
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            ...extraction
          };
    
          setReflectionNotes(prev => [...prev, newNote]);
          
          if (extraction.metrics_snapshot) {
            setCurrentMetrics(extraction.metrics_snapshot);
          }
      } catch (e) {
          console.error("Failed to analyze manual journal", e);
      }
  };

  const handleAddJournalEntry = (entry: JournalEntry) => {
    setJournalEntries(prev => [entry, ...prev]);
  };
  
  const handleDeleteJournalEntry = (id: string) => {
    setJournalEntries(prev => prev.filter(e => e.id !== id));
  };

  // Scratchpad Handlers
  const handleAddScratchpad = (content: string) => {
    setScratchpadEntries(prev => [{
      id: crypto.randomUUID(),
      content,
      createdAt: new Date().toISOString(),
      isArchived: false
    }, ...prev]);
  };

  const handleUpdateScratchpad = (id: string, content: string) => {
    setScratchpadEntries(prev => prev.map(e => e.id === id ? { ...e, content } : e));
  };

  const handleArchiveScratchpad = (id: string) => {
    setScratchpadEntries(prev => prev.map(e => e.id === id ? { ...e, isArchived: true } : e));
  };
  
  const handleRestoreScratchpad = (id: string) => {
    setScratchpadEntries(prev => prev.map(e => e.id === id ? { ...e, isArchived: false } : e));
  };

  const handleDeleteScratchpad = (id: string) => {
    setScratchpadEntries(prev => prev.filter(e => e.id !== id));
  };

  const loadDemoData = () => {
    setModalConfig({
      isOpen: true,
      title: 'Load 8-Week Demo?',
      message: 'This will replace your current data with a comprehensive 8-week thesis journey demonstration. Any existing progress will be lost.',
      isDestructive: true,
      onConfirm: () => {
        setSessions(DEMO_SESSIONS);
        setActiveSessionId(DEMO_SESSIONS[0].id);
        setReflectionNotes(DEMO_NOTES);
        setCurrentMetrics(DEMO_METRICS);
        setJournalEntries(DEMO_JOURNALS);
        setScratchpadEntries([]); // Reset scratchpad for demo
        setView('JOURNALS');
        setModalConfig(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const startNewJournal = () => {
    setModalConfig({
      isOpen: true,
      title: 'Start Fresh?',
      message: 'Are you sure you want to delete all current data and start a new journal? This action cannot be undone.',
      isDestructive: true,
      onConfirm: () => {
        setSessions([]);
        createNewSession();
        setReflectionNotes([]);
        setCurrentMetrics(INITIAL_METRICS);
        setJournalEntries([]);
        setScratchpadEntries([]);
        setView('CHAT');
        setModalConfig(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleExportData = () => {
    const data = {
      version: 1,
      timestamp: new Date().toISOString(),
      sessions,
      reflectionNotes,
      currentMetrics,
      journalEntries,
      scratchpadEntries
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `thesis_journal_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportHtml = () => {
    const html = generateHtmlPortfolio(currentMetrics, journalEntries, reflectionNotes);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `thesis_portfolio_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.version && data.sessions) {
          setModalConfig({
            isOpen: true,
            title: 'Import Backup?',
            message: 'This will overwrite your current data with the contents of the backup file. Continue?',
            isDestructive: true,
            onConfirm: () => {
              setSessions(data.sessions);
              setReflectionNotes(data.reflectionNotes || []);
              setCurrentMetrics(data.currentMetrics || INITIAL_METRICS);
              setJournalEntries(data.journalEntries || []);
              setScratchpadEntries(data.scratchpadEntries || []);
              if (data.sessions.length > 0) setActiveSessionId(data.sessions[0].id);
              setModalConfig(prev => ({ ...prev, isOpen: false }));
            }
          });
        } else {
          alert('Invalid backup file format.');
        }
      } catch (err) {
        alert('Failed to parse backup file.');
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  if (!isInitialized) return null;

  const activeSession = sessions.find(s => s.id === activeSessionId) || null;

  return (
    <div className="flex h-screen bg-slate-100">
      <ConfirmationModal
        isOpen={modalConfig.isOpen}
        title={modalConfig.title}
        message={modalConfig.message}
        onConfirm={modalConfig.onConfirm}
        onCancel={() => setModalConfig(prev => ({ ...prev, isOpen: false }))}
        isDestructive={modalConfig.isDestructive}
      />

      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
      
      {/* Hidden File Input for Import */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleImportFile} 
        accept=".json" 
        className="hidden" 
      />

      {/* Sidebar Navigation */}
      <div className="w-20 md:w-64 bg-slate-900 text-slate-300 flex flex-col transition-all duration-300 flex-shrink-0 z-50">
        <div className="p-6 flex items-center gap-3 text-white border-b border-slate-800 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setIsAboutOpen(true)}>
          <GraduationCap className="w-8 h-8 text-indigo-400" />
          <span className="font-bold text-lg hidden md:block tracking-tight">ThesisGenius</span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setView('CHAT')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
              view === 'CHAT' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'hover:bg-slate-800'
            }`}
          >
            <MessageSquare size={20} />
            <span className="hidden md:block font-medium">Coach Chat</span>
          </button>
          
          <button
            onClick={() => setView('METRICS')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
              view === 'METRICS' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard size={20} />
            <span className="hidden md:block font-medium">Growth Metrics</span>
          </button>

          <button
            onClick={() => setView('JOURNALS')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
              view === 'JOURNALS' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'hover:bg-slate-800'
            }`}
          >
            <BookText size={20} />
            <span className="hidden md:block font-medium">Journals</span>
          </button>

          <button
            onClick={() => setView('SCRATCHPAD')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
              view === 'SCRATCHPAD' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'hover:bg-slate-800'
            }`}
          >
            <StickyNote size={20} />
            <span className="hidden md:block font-medium">Scratchpad</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-1">
           <button 
             onClick={() => setIsAboutOpen(true)}
             className="w-full flex items-center gap-2 p-2 text-xs text-indigo-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
           >
             <Info size={14} />
             <span className="hidden md:block">About / Help</span>
           </button>
           <button 
             onClick={handleExportHtml}
             className="w-full flex items-center gap-2 p-2 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
           >
             <FileCode size={14} />
             <span className="hidden md:block">Export Portfolio (HTML)</span>
           </button>
           <button 
             onClick={handleExportData}
             className="w-full flex items-center gap-2 p-2 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
           >
             <Download size={14} />
             <span className="hidden md:block">Backup Data (JSON)</span>
           </button>
           <button 
             onClick={handleImportClick}
             className="w-full flex items-center gap-2 p-2 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
           >
             <Upload size={14} />
             <span className="hidden md:block">Import Backup</span>
           </button>
           <div className="h-px bg-slate-800 my-2"></div>
           <button 
             onClick={loadDemoData}
             className="w-full flex items-center gap-2 p-2 text-xs text-indigo-400 hover:text-indigo-300 hover:bg-slate-800 rounded-lg transition-colors"
           >
             <Database size={14} />
             <span className="hidden md:block">Load 8-Week Demo</span>
           </button>
           <button 
             onClick={startNewJournal}
             className="w-full flex items-center gap-2 p-2 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
           >
             <RefreshCcw size={14} />
             <span className="hidden md:block">Reset All Data</span>
           </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
        {/* View Router */}
        {view === 'CHAT' && (
          <div className="h-full w-full">
            <ChatInterface 
              sessions={sessions}
              activeSessionId={activeSessionId}
              onSessionCreate={createNewSession}
              onSessionSelect={setActiveSessionId}
              onSessionRename={renameSession}
              onSessionDelete={deleteSession}
              onSendMessage={handleSendMessage} 
              onGenerateJournal={handleGenerateJournalFromChat}
              isProcessing={isProcessing} 
            />
          </div>
        )}

        {view === 'METRICS' && (
          <div className="h-full w-full">
            <MetricsDashboard 
              currentMetrics={currentMetrics} 
              recentNotes={reflectionNotes} 
            />
          </div>
        )}

        {view === 'JOURNALS' && (
          <div className="h-full w-full">
            <JournalManager 
              entries={journalEntries}
              reflectionNotes={reflectionNotes}
              scratchpadEntries={scratchpadEntries}
              currentMetrics={currentMetrics}
              activeSession={activeSession}
              initialPendingChatSession={pendingJournalSessionId}
              onAddEntry={handleAddJournalEntry}
              onDeleteEntry={handleDeleteJournalEntry}
              onAnalyzeJournal={handleAnalyzeJournal}
            />
          </div>
        )}

        {view === 'SCRATCHPAD' && (
          <div className="h-full w-full">
            <Scratchpad 
              entries={scratchpadEntries}
              onAddEntry={handleAddScratchpad}
              onUpdateEntry={handleUpdateScratchpad}
              onArchiveEntry={handleArchiveScratchpad}
              onRestoreEntry={handleRestoreScratchpad}
              onDeleteEntry={handleDeleteScratchpad}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
