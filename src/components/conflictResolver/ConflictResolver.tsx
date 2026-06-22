import { useState, memo, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { motion } from 'framer-motion';
import {
  GitMerge, CheckCircle, ChevronDown, Loader2,
  Copy, Download, AlertTriangle, RotateCcw
} from 'lucide-react';
import type { Conflict } from '@/types';
import { useAppStore } from '@/store/useAppStore';

interface ConflictPanelProps {
  label: string;
  content: string;
  language: string;
  color: string;
  badge: string;
  onSelect: () => void;
}

function ConflictPanel({ label, content, language, color, badge, onSelect }: ConflictPanelProps) {
  return (
    <div className="flex flex-col flex-1 min-h-0 border border-[#30363d] rounded-lg overflow-hidden">
      <div
        className="flex items-center justify-between px-3 py-2 shrink-0"
        style={{ backgroundColor: color + '15', borderBottom: `1px solid ${color}30` }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-xs font-semibold" style={{ color }}>{label}</span>
          <span
            className="px-1.5 py-0.5 text-[10px] rounded-full font-mono"
            style={{ backgroundColor: color + '20', color }}
          >
            {badge}
          </span>
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onSelect}
          className="px-2.5 py-1 text-xs font-medium rounded-md transition-all hover:brightness-110"
          style={{ backgroundColor: color + '20', color, border: `1px solid ${color}40` }}
        >
          Keep This
        </motion.button>
      </div>
      <div className="flex-1 overflow-hidden">
        <Editor
          language={language}
          value={content}
          theme="vs-dark"
          loading={<div className="flex items-center justify-center h-full"><Loader2 size={16} className="animate-spin text-[#58a6ff]" /></div>}
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 12,
            fontFamily: "'JetBrains Mono', monospace",
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 8, bottom: 8 },
            scrollbar: { verticalScrollbarSize: 4, horizontalScrollbarSize: 4 },
          }}
        />
      </div>
    </div>
  );
}

interface ResolvedPanelProps {
  content: string;
  language: string;
  onChange: (val: string) => void;
}

function ResolvedPanel({ content, language, onChange }: ResolvedPanelProps) {
  return (
    <div className="flex flex-col flex-1 min-h-0 border border-[#3fb950]/30 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 bg-[#3fb950]/10 border-b border-[#3fb950]/20 shrink-0">
        <div className="flex items-center gap-2">
          <CheckCircle size={12} className="text-[#3fb950]" />
          <span className="text-xs font-semibold text-[#3fb950]">Resolved Output</span>
        </div>
        <button
          onClick={() => navigator.clipboard.writeText(content)}
          className="flex items-center gap-1 px-2 py-1 text-[10px] text-[#3fb950] hover:bg-[#3fb950]/10 rounded transition-colors"
        >
          <Copy size={10} />
          Copy
        </button>
      </div>
      <div className="flex-1 overflow-hidden">
        <Editor
          language={language}
          value={content}
          theme="vs-dark"
          onChange={val => onChange(val ?? '')}
          loading={<div className="flex items-center justify-center h-full"><Loader2 size={16} className="animate-spin text-[#58a6ff]" /></div>}
          options={{
            readOnly: false,
            minimap: { enabled: false },
            fontSize: 12,
            fontFamily: "'JetBrains Mono', monospace",
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 8, bottom: 8 },
            scrollbar: { verticalScrollbarSize: 4, horizontalScrollbarSize: 4 },
          }}
        />
      </div>
    </div>
  );
}

interface ConflictItemProps {
  conflict: Conflict;
  isSelected: boolean;
  onSelect: () => void;
}

function ConflictItem({ conflict, isSelected, onSelect }: ConflictItemProps) {
  const isResolved = conflict.status === 'resolved';
  return (
    <button
      onClick={onSelect}
      className={`w-full flex items-center gap-2 px-3 py-2 text-left transition-all ${
        isSelected ? 'bg-[#58a6ff]/10 border-l-2 border-l-[#58a6ff]' : 'hover:bg-[#21262d]/50'
      }`}
    >
      {isResolved ? (
        <CheckCircle size={12} className="text-[#3fb950] shrink-0" />
      ) : (
        <AlertTriangle size={12} className="text-[#d29922] shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-mono text-[#e6edf3] truncate">{conflict.filename.split('/').pop()}</p>
        <p className="text-[10px] text-[#484f58] truncate">{conflict.oursBranch} ↔ {conflict.theirsBranch}</p>
      </div>
      <span className={`text-[10px] px-1.5 py-0.5 rounded-full shrink-0 ${
        isResolved ? 'bg-[#3fb950]/15 text-[#3fb950]' : 'bg-[#d29922]/15 text-[#d29922]'
      }`}>
        {isResolved ? 'resolved' : `${conflict.totalConflicts} conflict${conflict.totalConflicts !== 1 ? 's' : ''}`}
      </span>
    </button>
  );
}

export const ConflictResolver = memo(function ConflictResolver() {
  const conflicts = useAppStore(s => s.conflicts);
  const selectedConflict = useAppStore(s => s.selectedConflict);
  const setSelectedConflict = useAppStore(s => s.setSelectedConflict);
  const resolveConflict = useAppStore(s => s.resolveConflict);

  const [resolvedContent, setResolvedContent] = useState('');
  const [isListOpen, setIsListOpen] = useState(true);

  const handleSelectOurs = () => {
    if (selectedConflict) setResolvedContent(selectedConflict.oursContent);
  };

  const handleSelectTheirs = () => {
    if (selectedConflict) setResolvedContent(selectedConflict.theirsContent);
  };

  const handleKeepBoth = () => {
    if (!selectedConflict) return;
    setResolvedContent(
      `${selectedConflict.oursContent}\n\n// ===== MERGED =====\n\n${selectedConflict.theirsContent}`
    );
  };

  const handleResolve = () => {
    if (selectedConflict && resolvedContent.trim()) {
      resolveConflict(selectedConflict.id, resolvedContent);
    }
  };

  const handleReset = () => {
    setResolvedContent('');
  };

  const unresolvedCount = conflicts.filter(c => c.status !== 'resolved').length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-[#30363d] bg-[#0d1117] shrink-0">
        <div className="flex items-center gap-2">
          <GitMerge size={14} className="text-[#d29922]" />
          <span className="text-sm font-semibold text-[#e6edf3]">Conflict Resolver</span>
          {unresolvedCount > 0 && (
            <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-[#d29922]/15 text-[#d29922] border border-[#d29922]/20">
              {unresolvedCount} unresolved
            </span>
          )}
        </div>
        {selectedConflict && (
          <div className="flex items-center gap-1">
            <button
              onClick={handleReset}
              className="flex items-center gap-1 px-2 py-1 text-xs text-[#7d8590] hover:text-[#e6edf3] transition-colors"
            >
              <RotateCcw size={11} />
              Reset
            </button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleResolve}
              disabled={!resolvedContent.trim()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#3fb950] hover:bg-[#4bc75e] text-white text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <CheckCircle size={12} />
              Mark Resolved
            </motion.button>
          </div>
        )}
      </div>

      {/* Conflict list */}
      <div className="border-b border-[#30363d] shrink-0">
        <button
          onClick={() => setIsListOpen(!isListOpen)}
          className="w-full flex items-center justify-between px-3 py-2 hover:bg-[#21262d]/50 transition-colors"
        >
          <span className="text-[10px] font-medium text-[#7d8590] uppercase tracking-wider">
            Conflicting Files ({conflicts.length})
          </span>
          <ChevronDown size={11} className={`text-[#484f58] transition-transform ${isListOpen ? 'rotate-180' : ''}`} />
        </button>
        {isListOpen && (
          <div className="border-t border-[#21262d]">
            {conflicts.map(conflict => (
              <ConflictItem
                key={conflict.id}
                conflict={conflict}
                isSelected={selectedConflict?.id === conflict.id}
                onSelect={() => {
                  setSelectedConflict(conflict);
                  setResolvedContent(conflict.resolvedContent || '');
                }}
              />
            ))}
          </div>
        )}
      </div>

      {!selectedConflict ? (
        <div className="flex flex-col items-center justify-center flex-1 p-8 text-center">
          <GitMerge size={32} className="text-[#30363d] mb-3" />
          <p className="text-sm text-[#7d8590]">Select a conflict to resolve</p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 p-3 gap-3">
          {/* Action buttons */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <span className="text-[10px] text-[#7d8590] uppercase tracking-wider font-medium">Actions:</span>
            {[
              { label: 'Keep Ours', action: handleSelectOurs, color: '#58a6ff' },
              { label: 'Keep Theirs', action: handleSelectTheirs, color: '#bc8cff' },
              { label: 'Keep Both', action: handleKeepBoth, color: '#3fb950' },
            ].map(({ label, action, color }) => (
              <motion.button
                key={label}
                whileTap={{ scale: 0.95 }}
                onClick={action}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border transition-all"
                style={{
                  color,
                  borderColor: color + '40',
                  backgroundColor: color + '10',
                }}
              >
                {label}
              </motion.button>
            ))}
          </div>

          {/* Side-by-side panels */}
          <div className="flex gap-3 flex-1 min-h-0">
            <ConflictPanel
              label={selectedConflict.oursLabel}
              content={selectedConflict.oursContent}
              language={selectedConflict.language}
              color="#58a6ff"
              badge="OURS"
              onSelect={handleSelectOurs}
            />
            <ConflictPanel
              label={selectedConflict.theirsLabel}
              content={selectedConflict.theirsContent}
              language={selectedConflict.language}
              color="#bc8cff"
              badge="THEIRS"
              onSelect={handleSelectTheirs}
            />
          </div>

          {/* Resolved panel */}
          <div className="h-48 shrink-0">
            <ResolvedPanel
              content={resolvedContent}
              language={selectedConflict.language}
              onChange={setResolvedContent}
            />
          </div>
        </div>
      )}
    </div>
  );
});
