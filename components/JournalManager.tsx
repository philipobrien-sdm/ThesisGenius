import React, { useState, useEffect } from 'react';
import { JournalEntry, ReflectionNote, ChatSession, ScratchpadEntry, GrowthMetrics } from '../types';
import { generateJournalEntry, generateJournalFromChat, StructuredJournalData, MetricSelfCheck } from '../services/geminiService';
import { BookOpen, PlusCircle, FileText, Loader2, Calendar, Save, X, Sparkles, LayoutTemplate, Trash2, Plus, Minus, MessageSquareText, CheckSquare, AlertCircle } from 'lucide-react';

interface JournalManagerProps {
  entries: JournalEntry[];
  reflectionNotes: ReflectionNote[];
  scratchpadEntries: ScratchpadEntry[];
  currentMetrics: GrowthMetrics;
  activeSession: ChatSession | null;
  initialPendingChatSession?: string | null;
  onAddEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (id: string) => void;
  onAnalyzeJournal: (content: string, selfChecks: MetricSelfCheck[]) => void;
}

const DEFAULT_FORM_STATE: StructuredJournalData = {
  title: '',
  overview: '',
  achievements: [''],
  challenges: '',
  learning: '',
  plans: [''],
  selfChecks: []
};

const METRIC_LABELS: Record<keyof GrowthMetrics, string> = {
  researchQuestionClarity: "Research Question Clarity",
  projectPlanning: "Project Planning",
  timeManagement: "Time Management",
  reflectionDepth: "Reflection Depth",
  litReviewUnderstanding: "Lit Review Understanding",
  methodologicalConfidence: "Methodological Confidence",
  technicalSkills: "Technical Skills",
  emotionalResilience: "Emotional Resilience",
  problemSolving: "Problem Solving",
  communicationClarity: "Communication Clarity"
};

const JournalManager: React.FC<JournalManagerProps> = ({ 
  entries, 
  reflectionNotes, 
  scratchpadEntries,
  currentMetrics,
  activeSession, 
  initialPendingChatSession,
  onAddEntry, 
  onDeleteEntry,
  onAnalyzeJournal
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  
  // Editor State
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<StructuredJournalData>(DEFAULT_FORM_STATE);
  const [editorType, setEditorType] = useState<'WEEKLY' | 'FINAL'>('WEEKLY');
  
  // Self Check State
  const [newCheckMetric, setNewCheckMetric] = useState<keyof GrowthMetrics>('researchQuestionClarity');
  const [newCheckEvidence, setNewCheckEvidence] = useState('');

  const selectedEntry = entries.find(e => e.id === selectedEntryId);

  // Handle external trigger to start generation from a specific chat session
  useEffect(() => {
    if (initialPendingChatSession && activeSession && activeSession.id === initialPendingChatSession && !isEditing) {
       startNewEntry('WEEKLY', 'CHAT');
    }
  }, [initialPendingChatSession, activeSession]);

  const startNewEntry = (type: 'WEEKLY' | 'FINAL', mode: 'AI' | 'TEMPLATE' | 'CHAT') => {
    setIsEditing(true);
    setEditorType(type);
    
    // Check for missing data in final report
    let prefilledChecks: MetricSelfCheck[] = [];
    if (type === 'FINAL') {
        prefilledChecks = (Object.keys(currentMetrics) as Array<keyof GrowthMetrics>)
            .filter(key => currentMetrics[key] === 0)
            .map(key => ({
                metric: key,
                evidence: "" // Prompt user to fill this
            }));
    }

    if (mode === 'TEMPLATE') {
      setFormData({
        ...DEFAULT_FORM_STATE,
        title: type === 'WEEKLY' ? `Week ${Math.ceil(entries.length + 1)}: Reflection` : 'Final Thesis Reflection',
        selfChecks: prefilledChecks
      });
    } else if (mode === 'CHAT') {
       generateFromChat();
    } else {
      generateFromNotes(type);
    }
  };

  const generateFromNotes = async (type: 'WEEKLY' | 'FINAL') => {
    setIsGenerating(true);
    setFormData({ ...DEFAULT_FORM_STATE, title: 'Analyzing Notes & Scratchpad...' });
    try {
      const relevantNotes = type === 'WEEKLY' ? reflectionNotes.slice(-10) : reflectionNotes;
      const data = await generateJournalEntry(relevantNotes, scratchpadEntries, type);
      
      // If Final, merge logic for missing data
      let checks = data.selfChecks || [];
      if (type === 'FINAL') {
          const missingKeys = (Object.keys(currentMetrics) as Array<keyof GrowthMetrics>)
            .filter(key => currentMetrics[key] === 0);
          
          const existingChecks = new Set(checks.map(c => c.metric));
          
          missingKeys.forEach(key => {
              if (!existingChecks.has(key)) {
                  checks.push({ metric: key, evidence: "" });
              }
          });
      }

      setFormData({ ...data, selfChecks: checks });
    } catch (e) {
      setFormData({
        ...DEFAULT_FORM_STATE,
        overview: "Error generating content. Please fill in manually."
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const generateFromChat = async () => {
    if (!activeSession) {
      setFormData({ ...DEFAULT_FORM_STATE, title: 'No Active Chat', overview: 'Please select a chat session in the Chat tab first.' });
      return;
    }
    setIsGenerating(true);
    setFormData({ ...DEFAULT_FORM_STATE, title: 'Analyzing Chat & Scratchpad...' });
    try {
      const data = await generateJournalFromChat(activeSession, reflectionNotes, scratchpadEntries);
      setFormData(data);
    } catch (e) {
      setFormData({
        ...DEFAULT_FORM_STATE,
        overview: "Error analyzing chat. Please fill in manually."
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    // Compile form data to Markdown for storage/display
    const selfChecksMd = formData.selfChecks && formData.selfChecks.length > 0 
        ? `\n## Growth Metric Self-Checks\n${formData.selfChecks.map(c => `- **${METRIC_LABELS[c.metric]}**: ${c.evidence}`).join('\n')}`
        : '';

    const markdownContent = `
# ${formData.title}

## Overview
${formData.overview}

## Achievements
${formData.achievements.map(a => `- ${a}`).join('\n')}

## Challenges
${formData.challenges}

## Learning & Development
${formData.learning}

## Plans for Next Steps
${formData.plans.map(p => `- ${p}`).join('\n')}
${selfChecksMd}
    `.trim();

    const newEntry: JournalEntry = {
      id: crypto.randomUUID(),
      type: editorType,
      title: formData.title,
      dateRange: 'Self-Reported',
      content: markdownContent,
      createdAt: new Date().toISOString()
    };
    onAddEntry(newEntry);
    
    // Trigger AI analysis for metrics update
    if (onAnalyzeJournal) {
        onAnalyzeJournal(markdownContent, formData.selfChecks || []);
    }

    setIsEditing(false);
    setSelectedEntryId(newEntry.id);
  };

  const updateField = (field: keyof StructuredJournalData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateListItem = (field: 'achievements' | 'plans', index: number, value: string) => {
    const newList = [...formData[field]];
    newList[index] = value;
    setFormData(prev => ({ ...prev, [field]: newList }));
  };

  const addListItem = (field: 'achievements' | 'plans') => {
    setFormData(prev => ({ ...prev, [field]: [...prev[field], ''] }));
  };

  const removeListItem = (field: 'achievements' | 'plans', index: number) => {
    setFormData(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));
  };

  const handleAddSelfCheck = () => {
      if (!newCheckEvidence.trim()) return;
      const newCheck: MetricSelfCheck = { metric: newCheckMetric, evidence: newCheckEvidence };
      setFormData(prev => ({
          ...prev,
          selfChecks: [...(prev.selfChecks || []), newCheck]
      }));
      setNewCheckEvidence('');
  };

  const removeSelfCheck = (index: number) => {
      setFormData(prev => ({
          ...prev,
          selfChecks: (prev.selfChecks || []).filter((_, i) => i !== index)
      }));
  };
  
  const updateSelfCheck = (index: number, evidence: string) => {
      const checks = [...(formData.selfChecks || [])];
      checks[index].evidence = evidence;
      setFormData(prev => ({ ...prev, selfChecks: checks }));
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(confirm("Delete this journal entry permanently?")) {
      onDeleteEntry(id);
      if (selectedEntryId === id) setSelectedEntryId(null);
    }
  };

  if (isEditing) {
    return (
      <div className="flex flex-col h-full bg-white">
        {/* Editor Header */}
        <div className="px-8 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">New Journal Entry</h2>
            <p className="text-xs text-slate-500">Fill out the structured template</p>
          </div>
          <div className="flex gap-3">
             <button 
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-200 text-sm font-medium transition-colors flex items-center gap-2"
            >
              <X size={16} /> Cancel
            </button>
            <button 
              onClick={handleSave}
              disabled={isGenerating}
              className="px-6 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm transition-colors flex items-center gap-2"
            >
              <Save size={16} /> Save Entry & Update Metrics
            </button>
          </div>
        </div>

        {/* Structured Form */}
        <div className="flex-1 overflow-y-auto p-8 max-w-4xl mx-auto w-full space-y-8">
           {isGenerating && (
              <div className="flex items-center justify-center p-8 bg-indigo-50 rounded-xl mb-6">
                 <Loader2 size={24} className="animate-spin text-indigo-600 mr-2" />
                 <span className="text-indigo-700 font-medium">AI is analyzing...</span>
              </div>
           )}

           <div className="space-y-2">
             <label className="block text-sm font-semibold text-slate-700">Entry Title</label>
             <input
               type="text"
               value={formData.title}
               onChange={(e) => updateField('title', e.target.value)}
               className="w-full text-xl font-serif font-bold text-slate-800 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
               placeholder="e.g. Week 4: Data Collection"
             />
           </div>
           
           <div className="space-y-2">
             <label className="block text-sm font-semibold text-slate-700">1. Overview</label>
             <textarea
               value={formData.overview}
               onChange={(e) => updateField('overview', e.target.value)}
               className="w-full h-32 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm leading-relaxed"
               placeholder="Summarize the main focus and activities..."
             />
           </div>

           <div className="space-y-3">
             <div className="flex justify-between items-center">
                <label className="block text-sm font-semibold text-slate-700">2. Achievements</label>
                <button onClick={() => addListItem('achievements')} className="text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium"><Plus size={14}/> Add Item</button>
             </div>
             {formData.achievements.map((item, idx) => (
               <div key={idx} className="flex gap-2">
                 <span className="text-slate-400 py-2">•</span>
                 <input
                   type="text"
                   value={item}
                   onChange={(e) => updateListItem('achievements', idx, e.target.value)}
                   className="flex-1 p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                   placeholder="Describe an achievement..."
                 />
                 <button onClick={() => removeListItem('achievements', idx)} className="text-slate-400 hover:text-red-500 p-2"><Minus size={16}/></button>
               </div>
             ))}
           </div>

           <div className="space-y-2">
             <label className="block text-sm font-semibold text-slate-700">3. Challenges</label>
             <textarea
               value={formData.challenges}
               onChange={(e) => updateField('challenges', e.target.value)}
               className="w-full h-24 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm leading-relaxed"
               placeholder="What obstacles did you face and how did you handle them?"
             />
           </div>

           <div className="space-y-2">
             <label className="block text-sm font-semibold text-slate-700">4. Learning & Development</label>
             <textarea
               value={formData.learning}
               onChange={(e) => updateField('learning', e.target.value)}
               className="w-full h-24 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm leading-relaxed"
               placeholder="What new skills or concepts did you master?"
             />
           </div>

           <div className="space-y-3 pb-6 border-b border-slate-200">
             <div className="flex justify-between items-center">
                <label className="block text-sm font-semibold text-slate-700">5. Plans for Next Steps</label>
                <button onClick={() => addListItem('plans')} className="text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium"><Plus size={14}/> Add Item</button>
             </div>
             {formData.plans.map((item, idx) => (
               <div key={idx} className="flex gap-2">
                 <span className="text-slate-400 py-2">→</span>
                 <input
                   type="text"
                   value={item}
                   onChange={(e) => updateListItem('plans', idx, e.target.value)}
                   className="flex-1 p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                   placeholder="Task for next week..."
                 />
                 <button onClick={() => removeListItem('plans', idx)} className="text-slate-400 hover:text-red-500 p-2"><Minus size={16}/></button>
               </div>
             ))}
           </div>

           {/* Self Check Section */}
           <div className="space-y-4 pb-10">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <CheckSquare className="text-emerald-500" />
                    Growth Metric Self-Check
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                    The AI uses this information to help update your Growth Metrics. 
                    {editorType === 'FINAL' && " Please specifically address any areas with missing data."}
                </p>
              </div>

              {/* List of existing checks */}
              <div className="space-y-3">
                  {formData.selfChecks?.map((check, idx) => (
                      <div key={idx} className={`p-4 rounded-lg border flex gap-3 ${!check.evidence ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200'}`}>
                          <div className="flex-1 space-y-2">
                             <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-slate-700">{METRIC_LABELS[check.metric]}</span>
                                {!check.evidence && (
                                    <span className="text-[10px] bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                                        <AlertCircle size={10} /> Missing Data
                                    </span>
                                )}
                             </div>
                             <textarea 
                                value={check.evidence}
                                onChange={(e) => updateSelfCheck(idx, e.target.value)}
                                placeholder={`Why do you deserve a higher score in ${METRIC_LABELS[check.metric]}? What evidence do you have?`}
                                className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-indigo-500"
                             />
                          </div>
                          <button onClick={() => removeSelfCheck(idx)} className="text-slate-400 hover:text-red-500 self-start"><Minus size={16}/></button>
                      </div>
                  ))}
              </div>

              {/* Add new check */}
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                 <div className="flex flex-col md:flex-row gap-3">
                    <select 
                        value={newCheckMetric}
                        onChange={(e) => setNewCheckMetric(e.target.value as keyof GrowthMetrics)}
                        className="p-2 border border-slate-300 rounded text-sm bg-white"
                    >
                        {Object.entries(METRIC_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                    <input 
                        type="text"
                        value={newCheckEvidence}
                        onChange={(e) => setNewCheckEvidence(e.target.value)}
                        placeholder="Add evidence for this metric..."
                        className="flex-1 p-2 border border-slate-300 rounded text-sm"
                        onKeyDown={(e) => e.key === 'Enter' && handleAddSelfCheck()}
                    />
                    <button 
                        onClick={handleAddSelfCheck}
                        disabled={!newCheckEvidence.trim()}
                        className="bg-indigo-600 text-white px-4 py-2 rounded text-sm font-medium disabled:opacity-50"
                    >
                        Add
                    </button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-slate-50 overflow-hidden">
      {/* Sidebar List */}
      <div className="w-1/3 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2 mb-4">
            <BookOpen className="text-indigo-600" size={20} />
            Journal Entries
          </h2>
          
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => startNewEntry('WEEKLY', 'CHAT')}
              className={`col-span-2 text-xs font-medium py-3 px-3 rounded-lg border transition-colors flex items-center justify-center gap-2 ${
                activeSession 
                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200' 
                  : 'bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed'
              }`}
              disabled={!activeSession}
              title={!activeSession ? "Select a chat session first" : "Draft from current chat"}
            >
              <MessageSquareText size={14} />
              Analyze Active Chat
            </button>

            <button
              onClick={() => startNewEntry('WEEKLY', 'AI')}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium py-2 px-3 rounded-lg border border-indigo-200 transition-colors flex items-center justify-center gap-1"
            >
              <Sparkles size={14} />
              From Notes
            </button>
            <button
              onClick={() => startNewEntry('WEEKLY', 'TEMPLATE')}
              className="bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium py-2 px-3 rounded-lg border border-slate-200 transition-colors flex items-center justify-center gap-1"
            >
              <LayoutTemplate size={14} />
              Template
            </button>
            <button
              onClick={() => startNewEntry('FINAL', 'TEMPLATE')}
              className="col-span-2 bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium py-2 px-3 rounded-lg border border-slate-200 transition-colors flex items-center justify-center gap-1"
            >
              <FileText size={14} />
              Final Report Template
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {entries.length === 0 && (
            <div className="text-center text-slate-400 p-8 text-sm">
              No journals yet. Generate one to see it here.
            </div>
          )}
          {entries.map(entry => (
            <div
              key={entry.id}
              onClick={() => setSelectedEntryId(entry.id)}
              className={`group w-full text-left p-3 rounded-lg border transition-all cursor-pointer relative ${
                selectedEntryId === entry.id 
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                  : 'bg-white border-slate-100 hover:border-indigo-200 text-slate-700'
              }`}
            >
              <div className="font-medium text-sm truncate pr-8">{entry.title}</div>
              <div className={`text-xs mt-1 flex items-center gap-1 ${selectedEntryId === entry.id ? 'text-indigo-200' : 'text-slate-400'}`}>
                <Calendar size={10} />
                {new Date(entry.createdAt).toLocaleDateString()}
              </div>
              
              <button
                onClick={(e) => handleDelete(entry.id, e)}
                className={`absolute right-2 top-3 p-1 rounded hover:bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity ${
                  selectedEntryId === entry.id ? 'text-white' : 'text-slate-400 hover:text-red-500 hover:bg-slate-100'
                }`}
                title="Delete Entry"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-2/3 h-full overflow-y-auto bg-slate-50 p-8">
        {selectedEntry ? (
          <div className="bg-white shadow-sm border border-slate-200 min-h-[800px] p-8 md:p-12 rounded-xl max-w-3xl mx-auto">
            <div className="border-b-2 border-slate-100 pb-6 mb-6">
              <h1 className="text-3xl font-serif font-bold text-slate-900 mb-2">{selectedEntry.title}</h1>
              <p className="text-slate-500 text-sm">Generated on {new Date(selectedEntry.createdAt).toLocaleString()}</p>
            </div>
            <article className="prose prose-slate prose-headings:font-serif prose-headings:text-slate-800 prose-p:text-slate-600 max-w-none font-serif leading-loose whitespace-pre-wrap">
              {selectedEntry.content}
            </article>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <BookOpen size={64} className="mb-4 opacity-20" />
            <p>Select a journal entry to view details</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JournalManager;
