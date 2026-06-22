import { memo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { GitCommit, CheckCircle, Clock, Hash, Plus, Minus, FileText, Tag } from 'lucide-react';
import type { Commit } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { formatRelativeTime } from '@/utils/dateUtils';
import { AuthorFinder } from './AuthorFinder';

interface CommitCardProps {
  commit: Commit;
  isSelected: boolean;
  index: number;
}

const CommitCard = memo(function CommitCard({ commit, isSelected, index }: CommitCardProps) {
  const setSelectedCommit = useAppStore(s => s.setSelectedCommit);

  const handleClick = useCallback(() => {
    setSelectedCommit(commit);
  }, [commit, setSelectedCommit]);

  const typeColor: Record<string, string> = {
    feat: '#3fb950',
    fix: '#f85149',
    refactor: '#bc8cff',
    style: '#58a6ff',
    perf: '#d29922',
    chore: '#7d8590',
    docs: '#39d353',
    test: '#e3b341',
    release: '#ff7b72',
  };

  const commitType = commit.message.split(':')[0]?.toLowerCase() ?? 'chore';
  const dotColor = typeColor[commitType] ?? '#7d8590';

  return (
    <motion.button
      id={`commit-${commit.shortSha}`}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03, duration: 0.2 }}
      whileHover={{ x: -2 }}
      onClick={handleClick}
      className={`w-full text-left px-3 py-3 border-b border-[#21262d] transition-all hover:bg-[#21262d]/50 ${
        isSelected ? 'bg-[#58a6ff]/8 border-l-2 border-l-[#58a6ff]' : ''
      }`}
    >
      {/* Top row: type dot + message */}
      <div className="flex items-start gap-2 mb-1.5">
        <div
          className="w-2 h-2 rounded-full mt-1.5 shrink-0"
          style={{ backgroundColor: dotColor, boxShadow: `0 0 6px ${dotColor}60` }}
        />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-[#e6edf3] leading-snug line-clamp-2">
            {commit.message}
          </p>
        </div>
        {commit.tags.length > 0 && (
          <span className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] rounded bg-[#d29922]/15 text-[#d29922] border border-[#d29922]/20 shrink-0">
            <Tag size={8} />
            {commit.tags[0]}
          </span>
        )}
      </div>

      {/* Author + time */}
      <div className="flex items-center gap-2 mb-1.5 pl-4">
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 text-white"
          style={{ backgroundColor: commit.authorAvatarColor }}
        >
          {commit.authorName.split(' ').map(n => n[0]).join('').slice(0, 2)}
        </div>
        <span className="text-[11px] text-[#7d8590] font-medium truncate">{commit.authorName}</span>
        <span className="text-[#484f58] text-[10px] flex items-center gap-0.5 ml-auto shrink-0">
          <Clock size={9} />
          {formatRelativeTime(commit.timestamp)}
        </span>
      </div>

      {/* Bottom row: sha + stats */}
      <div className="flex items-center gap-3 pl-4">
        <span className="flex items-center gap-1 text-[10px] font-mono text-[#58a6ff] bg-[#58a6ff]/10 px-1.5 py-0.5 rounded">
          <Hash size={8} />
          {commit.shortSha}
        </span>
        {commit.verified && (
          <CheckCircle size={10} className="text-[#3fb950]" />
        )}
        <span className="flex items-center gap-1 text-[10px] text-[#3fb950] ml-auto">
          <Plus size={9} />
          {commit.additions}
        </span>
        <span className="flex items-center gap-1 text-[10px] text-[#f85149]">
          <Minus size={9} />
          {commit.deletions}
        </span>
        <span className="flex items-center gap-1 text-[10px] text-[#7d8590]">
          <FileText size={9} />
          {commit.changedFiles}
        </span>
      </div>
    </motion.button>
  );
});

export function CommitTimeline() {
  const filteredCommits = useAppStore(s => s.filteredCommits);
  const selectedCommit = useAppStore(s => s.selectedCommit);
  const selectedAuthor = useAppStore(s => s.selectedAuthor);
  const setSelectedAuthor = useAppStore(s => s.setSelectedAuthor);

  return (
    <div className="flex flex-col h-full bg-[#161b22] border-l border-[#30363d]">
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-[#30363d] shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <GitCommit size={13} className="text-[#58a6ff]" />
            <span className="text-xs font-semibold text-[#e6edf3] uppercase tracking-wider">Timeline</span>
          </div>
          <span className="text-[10px] text-[#484f58] bg-[#21262d] px-2 py-0.5 rounded-full">
            {filteredCommits.length} commits
          </span>
        </div>
        {selectedAuthor && (
          <button
            onClick={() => setSelectedAuthor(null)}
            className="mt-1.5 flex items-center gap-1 text-[10px] text-[#58a6ff] hover:text-[#79b8ff] transition-colors"
          >
            ✕ Clear author filter
          </button>
        )}
      </div>

      {/* Author Finder */}
      <AuthorFinder />

      {/* Commits */}
      <div className="flex-1 overflow-y-auto">
        {filteredCommits.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <GitCommit size={32} className="text-[#30363d] mb-3" />
            <p className="text-sm text-[#7d8590]">No commits found</p>
            <p className="text-xs text-[#484f58] mt-1">Try changing branch or clearing filters</p>
          </div>
        ) : (
          filteredCommits.map((commit, index) => (
            <CommitCard
              key={commit.id}
              commit={commit}
              isSelected={selectedCommit?.id === commit.id}
              index={index}
            />
          ))
        )}
      </div>
    </div>
  );
}
