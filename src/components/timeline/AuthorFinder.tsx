import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, ChevronDown, ChevronUp, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export function AuthorFinder() {
  const [isOpen, setIsOpen] = useState(true);
  const authors = useAppStore(s => s.authors);
  const selectedAuthor = useAppStore(s => s.selectedAuthor);
  const setSelectedAuthor = useAppStore(s => s.setSelectedAuthor);
  const commits = useAppStore(s => s.commits);
  const selectedBranch = useAppStore(s => s.selectedBranch);

  // Count commits per author for this branch
  const authorCounts = authors.map(author => {
    const count = commits.filter(
      c => c.authorId === author.id && (c.branch === selectedBranch || c.branch === 'main')
    ).length;
    return { ...author, branchCommitCount: count };
  }).filter(a => a.branchCommitCount > 0)
    .sort((a, b) => b.branchCommitCount - a.branchCommitCount);

  return (
    <div className="border-b border-[#30363d] shrink-0">
      {/* Toggle header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2 hover:bg-[#21262d]/50 transition-colors"
      >
        <div className="flex items-center gap-1.5">
          <Users size={11} className="text-[#7d8590]" />
          <span className="text-[10px] font-medium text-[#7d8590] uppercase tracking-wider">Authors</span>
        </div>
        {isOpen ? <ChevronUp size={11} className="text-[#484f58]" /> : <ChevronDown size={11} className="text-[#484f58]" />}
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden"
          >
            <div className="px-2 pb-2 flex flex-wrap gap-1">
              {authorCounts.map(author => {
                const isActive = selectedAuthor === author.id;
                return (
                  <motion.button
                    id={`author-filter-${author.username}`}
                    key={author.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedAuthor(isActive ? null : author.id)}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-medium transition-all ${
                      isActive
                        ? 'text-white border'
                        : 'bg-[#21262d] text-[#7d8590] border border-[#30363d] hover:border-[#484f58] hover:text-[#e6edf3]'
                    }`}
                    style={
                      isActive
                        ? {
                            backgroundColor: author.avatarColor + '25',
                            borderColor: author.avatarColor + '60',
                            color: author.avatarColor,
                          }
                        : {}
                    }
                  >
                    <div
                      className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold text-white shrink-0"
                      style={{ backgroundColor: author.avatarColor }}
                    >
                      {author.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <span className="truncate max-w-[70px]">{author.name.split(' ')[0]}</span>
                    <span
                      className="px-1 rounded-full text-[9px] font-bold shrink-0"
                      style={{
                        backgroundColor: isActive ? author.avatarColor + '30' : '#30363d',
                        color: isActive ? author.avatarColor : '#7d8590',
                      }}
                    >
                      {author.branchCommitCount}
                    </span>
                    {isActive && <X size={9} />}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
