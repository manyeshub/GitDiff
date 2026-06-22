import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitBranch, ChevronDown, Check, Shield, ArrowUp, ArrowDown, Clock } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { formatRelativeTime } from '@/utils/dateUtils';

export function BranchSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selectedBranch = useAppStore(s => s.selectedBranch);
  const branches = useAppStore(s => s.branches);
  const setSelectedBranch = useAppStore(s => s.setSelectedBranch);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentBranch = branches.find(b => b.name === selectedBranch);

  return (
    <div ref={ref} className="relative">
      <motion.button
        id="branch-switcher-btn"
        whileTap={{ scale: 0.97 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#30363d] bg-[#161b22] hover:bg-[#21262d] hover:border-[#58a6ff]/40 transition-all text-sm"
      >
        <GitBranch size={14} className="text-[#58a6ff]" />
        <span className="text-[#e6edf3] font-medium max-w-[140px] truncate">{selectedBranch}</span>
        {currentBranch?.isProtected && (
          <Shield size={11} className="text-[#d29922]" />
        )}
        <ChevronDown
          size={12}
          className={`text-[#7d8590] transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 mt-2 w-80 glass-elevated rounded-xl border border-[#30363d] shadow-2xl shadow-black/60 z-50 overflow-hidden"
          >
            <div className="px-3 py-2 border-b border-[#30363d]">
              <p className="text-xs text-[#7d8590] font-medium uppercase tracking-wider">Switch Branch</p>
            </div>

            <div className="max-h-72 overflow-y-auto">
              {branches.map(branch => (
                <motion.button
                  key={branch.id}
                  id={`branch-${branch.name.replace(/\//g, '-')}`}
                  whileHover={{ x: 2 }}
                  onClick={() => {
                    setSelectedBranch(branch.name);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-start gap-3 px-3 py-2.5 hover:bg-[#30363d]/50 transition-all text-left ${
                    branch.name === selectedBranch ? 'bg-[#58a6ff]/10' : ''
                  }`}
                >
                  {/* Check/Branch icon */}
                  <div className="mt-0.5 w-4 shrink-0">
                    {branch.name === selectedBranch ? (
                      <Check size={14} className="text-[#58a6ff]" />
                    ) : (
                      <GitBranch size={14} className="text-[#7d8590]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className={`text-sm font-medium truncate ${branch.name === selectedBranch ? 'text-[#58a6ff]' : 'text-[#e6edf3]'}`}>
                        {branch.name}
                      </span>
                      {branch.isDefault && (
                        <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-[#3fb950]/15 text-[#3fb950] border border-[#3fb950]/20 shrink-0">
                          default
                        </span>
                      )}
                      {branch.isProtected && (
                        <Shield size={10} className="text-[#d29922] shrink-0" />
                      )}
                    </div>

                    <p className="text-xs text-[#7d8590] truncate mb-1">{branch.lastCommitMessage}</p>

                    <div className="flex items-center gap-3 text-[10px] text-[#484f58]">
                      <span className="flex items-center gap-1">
                        <Clock size={9} />
                        {formatRelativeTime(branch.lastCommitDate)}
                      </span>
                      {branch.aheadBy > 0 && (
                        <span className="flex items-center gap-0.5 text-[#3fb950]">
                          <ArrowUp size={9} />
                          {branch.aheadBy}
                        </span>
                      )}
                      {branch.behindBy > 0 && (
                        <span className="flex items-center gap-0.5 text-[#f85149]">
                          <ArrowDown size={9} />
                          {branch.behindBy}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>

            <div className="px-3 py-2 border-t border-[#30363d] bg-[#161b22]/50">
              <p className="text-[10px] text-[#484f58]">{branches.length} branches total</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
