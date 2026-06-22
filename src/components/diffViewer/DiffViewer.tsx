import { useState, memo } from 'react';
import { DiffEditor } from '@monaco-editor/react';
import { motion } from 'framer-motion';
import {
  GitCommit, Plus, Minus, FileText, ChevronLeft, ChevronRight,
  Columns2, AlignLeft, Loader2, GitPullRequest
} from 'lucide-react';
import type { Diff } from '@/types';
import { useAppStore } from '@/store/useAppStore';

interface DiffStatsBarProps {
  diff: Diff;
}

function DiffStatsBar({ diff }: DiffStatsBarProps) {
  const total = diff.additions + diff.deletions;
  const addPct = total > 0 ? (diff.additions / total) * 100 : 50;
  const delPct = total > 0 ? (diff.deletions / total) * 100 : 50;

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[#3fb950] flex items-center gap-0.5 font-mono">
        <Plus size={10} />
        {diff.additions}
      </span>
      <div className="flex h-1.5 w-20 rounded-full overflow-hidden bg-[#30363d]">
        <div className="bg-[#3fb950] rounded-l-full" style={{ width: `${addPct}%` }} />
        <div className="bg-[#f85149] rounded-r-full" style={{ width: `${delPct}%` }} />
      </div>
      <span className="text-xs text-[#f85149] flex items-center gap-0.5 font-mono">
        <Minus size={10} />
        {diff.deletions}
      </span>
    </div>
  );
}

interface DiffFileTabProps {
  diff: Diff;
  isSelected: boolean;
  onClick: () => void;
}

function DiffFileTab({ diff, isSelected, onClick }: DiffFileTabProps) {
  const statusColors = {
    added: 'text-[#3fb950]',
    modified: 'text-[#d29922]',
    deleted: 'text-[#f85149]',
    renamed: 'text-[#58a6ff]',
  };

  const statusLabels = {
    added: 'A',
    modified: 'M',
    deleted: 'D',
    renamed: 'R',
  };

  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border-b-2 transition-all shrink-0 max-w-[200px] ${
        isSelected
          ? 'border-[#58a6ff] text-[#e6edf3] bg-[#58a6ff]/5'
          : 'border-transparent text-[#7d8590] hover:text-[#e6edf3] hover:border-[#30363d]'
      }`}
    >
      <span className={`font-bold text-[10px] w-4 text-center shrink-0 ${statusColors[diff.status]}`}>
        {statusLabels[diff.status]}
      </span>
      <span className="truncate font-mono text-[11px]">
        {diff.filename.split('/').pop()}
      </span>
    </button>
  );
}

export const DiffViewer = memo(function DiffViewer() {
  const diffs = useAppStore(s => s.diffs);
  const selectedDiff = useAppStore(s => s.selectedDiff);
  const setSelectedDiff = useAppStore(s => s.setSelectedDiff);
  const diffViewMode = useAppStore(s => s.diffViewMode);
  const setDiffViewMode = useAppStore(s => s.setDiffViewMode);
  const selectedCommit = useAppStore(s => s.selectedCommit);

  const [fileTabIndex, setFileTabIndex] = useState(0);

  if (!selectedCommit || diffs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="w-16 h-16 rounded-2xl bg-[#21262d] border border-[#30363d] flex items-center justify-center mb-4">
          <GitPullRequest size={28} className="text-[#30363d]" />
        </div>
        <h3 className="text-[#e6edf3] font-semibold mb-2">No diff selected</h3>
        <p className="text-sm text-[#7d8590] max-w-48">
          Select a commit from the timeline to view code changes
        </p>
      </div>
    );
  }

  const activeDiff = selectedDiff ?? diffs[0];
  const totalAdditions = diffs.reduce((s, d) => s + d.additions, 0);
  const totalDeletions = diffs.reduce((s, d) => s + d.deletions, 0);

  const canGoPrev = fileTabIndex > 0;
  const canGoNext = fileTabIndex < diffs.length - 1;

  return (
    <div className="flex flex-col h-full">
      {/* Commit info bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#30363d] bg-[#0d1117] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
            style={{ backgroundColor: selectedCommit.authorAvatarColor }}
          >
            {selectedCommit.authorName.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#e6edf3] truncate">{selectedCommit.message}</p>
            <div className="flex items-center gap-2 text-[10px] text-[#484f58]">
              <span className="font-mono text-[#58a6ff]">{selectedCommit.shortSha}</span>
              <span>by {selectedCommit.authorName}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#7d8590]">
            <FileText size={11} />
            <span>{diffs.length} files</span>
            <span className="text-[#3fb950]">+{totalAdditions}</span>
            <span className="text-[#f85149]">-{totalDeletions}</span>
          </div>
          {/* View mode toggle */}
          <div className="flex items-center bg-[#21262d] rounded-lg border border-[#30363d] p-0.5">
            <button
              onClick={() => setDiffViewMode('split')}
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-all ${
                diffViewMode === 'split' ? 'bg-[#58a6ff] text-white' : 'text-[#7d8590] hover:text-[#e6edf3]'
              }`}
            >
              <Columns2 size={11} />
              <span className="hidden sm:block">Split</span>
            </button>
            <button
              onClick={() => setDiffViewMode('inline')}
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-all ${
                diffViewMode === 'inline' ? 'bg-[#58a6ff] text-white' : 'text-[#7d8590] hover:text-[#e6edf3]'
              }`}
            >
              <AlignLeft size={11} />
              <span className="hidden sm:block">Inline</span>
            </button>
          </div>
        </div>
      </div>

      {/* File tabs */}
      <div className="flex items-center border-b border-[#30363d] bg-[#161b22] shrink-0">
        <button
          onClick={() => {
            if (canGoPrev) {
              setFileTabIndex(i => i - 1);
              setSelectedDiff(diffs[fileTabIndex - 1]);
            }
          }}
          disabled={!canGoPrev}
          className="p-1.5 text-[#7d8590] hover:text-[#e6edf3] disabled:opacity-30 transition-colors shrink-0"
        >
          <ChevronLeft size={12} />
        </button>

        <div className="flex-1 flex overflow-x-auto scrollbar-none">
          {diffs.map((diff, idx) => (
            <DiffFileTab
              key={diff.id}
              diff={diff}
              isSelected={activeDiff.id === diff.id}
              onClick={() => {
                setSelectedDiff(diff);
                setFileTabIndex(idx);
              }}
            />
          ))}
        </div>

        <button
          onClick={() => {
            if (canGoNext) {
              setFileTabIndex(i => i + 1);
              setSelectedDiff(diffs[fileTabIndex + 1]);
            }
          }}
          disabled={!canGoNext}
          className="p-1.5 text-[#7d8590] hover:text-[#e6edf3] disabled:opacity-30 transition-colors shrink-0"
        >
          <ChevronRight size={12} />
        </button>
      </div>

      {/* Diff stats for current file */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#21262d] bg-[#0d1117] shrink-0">
        <span className="text-[11px] font-mono text-[#7d8590] truncate">{activeDiff.filename}</span>
        <DiffStatsBar diff={activeDiff} />
      </div>

      {/* Monaco Diff Editor */}
      <div className="flex-1 overflow-hidden">
        <DiffEditor
          language={activeDiff.language}
          original={activeDiff.oldContent}
          modified={activeDiff.newContent}
          theme="vs-dark"
          loading={
            <div className="flex items-center justify-center h-full gap-2 text-[#7d8590]">
              <Loader2 size={20} className="animate-spin text-[#58a6ff]" />
              <span className="text-sm">Loading diff...</span>
            </div>
          }
          options={{
            readOnly: true,
            renderSideBySide: diffViewMode === 'split',
            minimap: { enabled: false },
            fontSize: 12,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontLigatures: true,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 8, bottom: 8 },
            scrollbar: {
              vertical: 'visible',
              horizontal: 'visible',
              verticalScrollbarSize: 6,
              horizontalScrollbarSize: 6,
            },
          }}
        />
      </div>
    </div>
  );
});
