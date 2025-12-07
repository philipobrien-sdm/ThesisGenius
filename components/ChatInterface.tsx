import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, Sender, ChatSession } from '../types';
import { Send, User, Bot, Loader2, Search, Plus, MessageSquare, Trash2, Edit2, X, Check, Menu, FileText } from 'lucide-react';

interface ChatInterfaceProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSessionCreate: () => void;
  onSessionSelect: (id: string) => void;
  onSessionRename: (id: string, newTitle: string) => void;
  onSessionDelete: (id: string) => void;
  onSendMessage: (text: string) => Promise<void>;
  onGenerateJournal?: (sessionId: string) => void;
  isProcessing: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  sessions, 
  activeSessionId, 
  onSessionCreate, 
  onSessionSelect, 
  onSessionRename,
  onSessionDelete,
  onSendMessage, 
  onGenerateJournal,
  isProcessing 
}) => {
  const [input, setInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // Toggle for mobile
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeSession = sessions.find(s => s.id === activeSessionId);

  // Auto-scroll to bottom of active chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeSession?.messages, isProcessing, activeSessionId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    const text = input;
    setInput('');
    await onSendMessage(text);
  };

  const handleStartRename = (session: ChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(session.id);
    setEditTitle(session.title);
  };

  const handleFinishRename = (e: React.MouseEvent | React.FormEvent) => {
    e.stopPropagation();
    if (editingSessionId && editTitle.trim()) {
      onSessionRename(editingSessionId, editTitle);
      setEditingSessionId(null);
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(confirm("Are you sure you want to delete this chat session?")) {
      onSessionDelete(id);
    }
  };

  // Filter sessions for search
  const filteredSessions = sessions.filter(s => {
    const term = searchTerm.toLowerCase();
    const titleMatch = s.title.toLowerCase().includes(term);
    const contentMatch = s.messages.some(m => m.text.toLowerCase().includes(term));
    return titleMatch || contentMatch;
  });

  // Sort by last modified descending
  const sortedSessions = [...filteredSessions].sort((a, b) => 
    new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()
  );

  return (
    <div className="flex h-full bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden relative">
      
      {/* Sidebar Toggle for Mobile */}
      <button 
        className="md:hidden absolute top-4 left-4 z-20 bg-white p-2 rounded-md shadow border"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        <Menu size={20} />
      </button>

      {/* Session Sidebar */}
      <div className={`
        ${isSidebarOpen ? 'w-full md:w-80' : 'w-0 hidden'} 
        md:block flex-shrink-0 border-r border-slate-200 bg-slate-50 flex flex-col transition-all duration-300
        absolute md:relative z-10 h-full
      `}>
        <div className="p-4 border-b border-slate-200">
          <button 
            onClick={onSessionCreate}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 font-medium transition-colors shadow-sm mb-4"
          >
            <Plus size={18} />
            New Reflection Session
          </button>
          
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search past conversations..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sortedSessions.map(session => (
            <div 
              key={session.id}
              onClick={() => {
                onSessionSelect(session.id);
                if(window.innerWidth < 768) setIsSidebarOpen(false);
              }}
              className={`group flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                activeSessionId === session.id 
                  ? 'bg-white shadow-sm border border-indigo-100 ring-1 ring-indigo-500/20' 
                  : 'hover:bg-slate-200 border border-transparent'
              }`}
            >
              <div className={`p-2 rounded-full ${activeSessionId === session.id ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'}`}>
                <MessageSquare size={16} />
              </div>

              <div className="flex-1 min-w-0">
                {editingSessionId === session.id ? (
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    <input 
                      autoFocus
                      className="w-full text-sm border border-indigo-300 rounded px-1 py-0.5 focus:outline-none"
                      value={editTitle}
                      onChange={e => setEditTitle(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleFinishRename(e)}
                    />
                    <button onClick={handleFinishRename} className="text-emerald-600 hover:bg-emerald-50 p-1 rounded"><Check size={14}/></button>
                    <button onClick={(e) => { e.stopPropagation(); setEditingSessionId(null); }} className="text-red-500 hover:bg-red-50 p-1 rounded"><X size={14}/></button>
                  </div>
                ) : (
                  <>
                    <h3 className={`text-sm font-medium truncate ${activeSessionId === session.id ? 'text-indigo-900' : 'text-slate-700'}`}>
                      {session.title}
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      {new Date(session.lastModified).toLocaleDateString()}
                    </p>
                  </>
                )}
              </div>

              {activeSessionId === session.id && !editingSessionId && (
                <div className="flex opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                  <button 
                    onClick={(e) => handleStartRename(session, e)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                    title="Rename"
                  >
                    <Edit2 size={12} />
                  </button>
                  <button 
                    onClick={(e) => handleDelete(session.id, e)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                    title="Delete"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              )}
            </div>
          ))}

          {sortedSessions.length === 0 && (
             <div className="text-center p-8 text-slate-400 text-xs">
               {searchTerm ? "No sessions found matching your search." : "No sessions yet. Start a new chat!"}
             </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-white relative">
        {/* Chat Header */}
        <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-sm z-10">
          <div className="flex items-center gap-3 pl-10 md:pl-0">
             <div className="bg-indigo-600 text-white p-2 rounded-lg">
                <Bot size={20} />
             </div>
             <div>
               <h2 className="font-bold text-slate-800 text-sm md:text-base">{activeSession?.title || "New Session"}</h2>
               <span className="text-xs text-slate-500 flex items-center gap-1">
                 Gemini 2.5 Flash • Reflective Mirror Mode
               </span>
             </div>
          </div>
          {activeSession && onGenerateJournal && (
            <button
              onClick={() => onGenerateJournal(activeSession.id)}
              className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-lg text-sm font-medium transition-colors"
            >
              <FileText size={16} />
              <span className="hidden sm:inline">Draft Journal</span>
            </button>
          )}
        </div>

        {/* Messages */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-50/50"
        >
          {(!activeSession || activeSession.messages.length === 0) && (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-8">
              <div className="bg-indigo-50 p-4 rounded-full mb-4">
                 <Bot size={32} className="text-indigo-400" />
              </div>
              <p className="font-medium text-slate-600">Reflective Mirror Active</p>
              <p className="text-sm max-w-md mt-2 leading-relaxed">
                I am here to help you reflect, not to do the work for you. 
                Share your current thoughts, and I will help you structure them.
              </p>
            </div>
          )}
          
          {activeSession?.messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${msg.sender === Sender.USER ? 'ml-auto flex-row-reverse' : 'mr-auto flex-row'}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
                msg.sender === Sender.USER ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-emerald-600'
              }`}>
                {msg.sender === Sender.USER ? <User size={16} /> : <Bot size={16} />}
              </div>
              
              <div className={`rounded-2xl px-5 py-3.5 text-sm leading-relaxed shadow-sm ${
                msg.sender === Sender.USER 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-white text-slate-800 rounded-tl-none border border-slate-200'
              }`}>
                 <p className="whitespace-pre-wrap">{msg.text}</p>
                 <span className={`text-[10px] mt-2 block opacity-70 ${msg.sender === Sender.USER ? 'text-indigo-100' : 'text-slate-400'}`}>
                   {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                 </span>
              </div>
            </div>
          ))}

          {isProcessing && (
            <div className="flex gap-3 max-w-3xl">
              <div className="w-8 h-8 rounded-full bg-white border border-slate-200 text-emerald-600 flex items-center justify-center shadow-sm">
                <Bot size={16} />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-5 py-4 shadow-sm flex items-center gap-3">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span className="text-sm text-slate-500 font-medium animate-pulse">Reflecting on your input...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-slate-200">
          <form onSubmit={handleSubmit} className="flex gap-2 max-w-4xl mx-auto">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={activeSession ? "Type your reflection here..." : "Select or start a session..."}
              disabled={isProcessing || !activeSession}
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isProcessing || !activeSession}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-5 rounded-xl transition-colors flex items-center justify-center shadow-sm"
            >
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
