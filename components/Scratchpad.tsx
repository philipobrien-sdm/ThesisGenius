import React, { useState } from 'react';
import { ScratchpadEntry } from '../types';
import { Archive, Plus, StickyNote, Trash2, Undo, Calendar } from 'lucide-react';

interface ScratchpadProps {
  entries: ScratchpadEntry[];
  onAddEntry: (content: string) => void;
  onUpdateEntry: (id: string, content: string) => void;
  onArchiveEntry: (id: string) => void;
  onRestoreEntry: (id: string) => void;
  onDeleteEntry: (id: string) => void;
}

const Scratchpad: React.FC<ScratchpadProps> = ({
  entries,
  onAddEntry,
  onUpdateEntry,
  onArchiveEntry,
  onRestoreEntry,
  onDeleteEntry,
}) => {
  const [newNoteContent, setNewNoteContent] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const handleAdd = () => {
    if (!newNoteContent.trim()) return;
    onAddEntry(newNoteContent);
    setNewNoteContent('');
  };

  const displayedEntries = entries
    .filter(e => e.isArchived === showArchived)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="h-full flex flex-col bg-slate-100 p-6 overflow-hidden">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <StickyNote className="text-amber-500" />
            Scratchpad
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Informal thoughts and ideas. Used as context for AI journal generation.
          </p>
        </div>
        <button
          onClick={() => setShowArchived(!showArchived)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 border ${
            showArchived 
              ? 'bg-slate-800 text-white border-slate-800' 
              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
          }`}
        >
          <Archive size={16} />
          {showArchived ? 'View Active' : 'View Archived'}
        </button>
      </div>

      {/* Input Area (Only visible in Active mode) */}
      {!showArchived && (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-8 flex gap-4">
          <textarea
            value={newNoteContent}
            onChange={(e) => setNewNoteContent(e.target.value)}
            placeholder="Jot down a quick thought, idea, or reminder..."
            className="flex-1 resize-none h-20 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-400 focus:border-amber-400 text-sm"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.ctrlKey) handleAdd();
            }}
          />
          <button
            onClick={handleAdd}
            disabled={!newNoteContent.trim()}
            className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 rounded-lg font-medium transition-colors flex flex-col items-center justify-center gap-1 shadow-sm"
          >
            <Plus size={24} />
            <span className="text-xs">Add</span>
          </button>
        </div>
      )}

      {/* Notes Grid */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {displayedEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-400">
            <StickyNote size={48} className="mb-2 opacity-20" />
            <p>No {showArchived ? 'archived' : 'active'} notes found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayedEntries.map((entry) => (
              <div 
                key={entry.id} 
                className={`group flex flex-col p-5 rounded-xl shadow-sm border transition-all hover:shadow-md ${
                  entry.isArchived 
                    ? 'bg-slate-200 border-slate-300 text-slate-500' 
                    : 'bg-amber-50 border-amber-200 text-slate-800 rotate-1 hover:rotate-0'
                }`}
              >
                <textarea
                  value={entry.content}
                  onChange={(e) => onUpdateEntry(entry.id, e.target.value)}
                  disabled={entry.isArchived}
                  className="flex-1 bg-transparent resize-none focus:outline-none mb-4 text-sm leading-relaxed"
                />
                
                <div className="flex justify-between items-end text-xs opacity-60 group-hover:opacity-100 transition-opacity">
                  <div className="flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(entry.createdAt).toLocaleDateString()}
                  </div>
                  <div className="flex gap-2">
                    {entry.isArchived ? (
                      <>
                        <button
                          onClick={() => onRestoreEntry(entry.id)}
                          className="p-1.5 bg-white rounded-full hover:bg-indigo-100 hover:text-indigo-600 transition-colors shadow-sm"
                          title="Restore"
                        >
                          <Undo size={14} />
                        </button>
                        <button
                          onClick={() => onDeleteEntry(entry.id)}
                          className="p-1.5 bg-white rounded-full hover:bg-red-100 hover:text-red-600 transition-colors shadow-sm"
                          title="Permanently Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => onArchiveEntry(entry.id)}
                        className="p-1.5 bg-white/50 hover:bg-white rounded-full hover:text-amber-700 transition-colors shadow-sm"
                        title="Archive"
                      >
                        <Archive size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Scratchpad;
