import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, GitCommit, User, File, Code, ArrowRight, Loader2 } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { SearchResult } from '@/types';
import { formatRelativeTime } from '@/utils/dateUtils';

interface SearchResultItemProps {
  result: SearchResult;
  isSelected: boolean;
  onClick: () => void;
}

function SearchResultItem({ result, isSelected, onClick }: SearchResultItemProps) {
  const icons = {
    commit: <GitCommit size={14} className="text-[#58a6ff] shrink-0" />,
    author: <User size={14} className="text-[#bc8cff] shrink-0" />,
    file: <File size={14} className="text-[#d29922] shrink-0" />,
    code: <Code size={14} className="text-[#3fb950] shrink-0" />,
  };

  const typeColors = {
    commit: '#58a6ff',
    author: '#bc8cff',
    file: '#d29922',
    code: '#3fb950',
  };

  return (
    <motion.button
      whileHover={{ x: 2 }}
      onClick={onClick}
      className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-all ${
        isSelected ? 'bg-[#58a6ff]/10' : 'hover:bg-[#21262d]'
      }`}
    >
      <div className="mt-0.5">{icons[result.type]}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <p className="text-sm font-medium text-[#e6edf3] truncate">{result.title}</p>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-full shrink-0 uppercase font-medium"
            style={{ backgroundColor: typeColors[result.type] + '20', color: typeColors[result.type] }}
          >
            {result.type}
          </span>
        </div>
        <p className="text-xs text-[#7d8590] truncate">{result.subtitle}</p>
        {result.highlight && (
          <p className="text-[11px] text-[#484f58] truncate mt-0.5 font-mono">{result.highlight}</p>
        )}
      </div>
      <ArrowRight size={12} className={`text-[#484f58] shrink-0 mt-1 ${isSelected ? 'text-[#58a6ff]' : ''}`} />
    </motion.button>
  );
}

interface GlobalSearchProps {
  onClose: () => void;
}

export function GlobalSearch({ onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { searchResults, isSearching, setSearchQuery } = useAppStore(s => ({
    searchResults: s.searchResults,
    isSearching: s.isSearching,
    setSearchQuery: s.setSearchQuery,
  }));
  const setSelectedCommit = useAppStore(s => s.setSelectedCommit);
  const setSelectedFile = useAppStore(s => s.setSelectedFile);
  const setSelectedAuthor = useAppStore(s => s.setSelectedAuthor);
  const commits = useAppStore(s => s.commits);
  const fileTree = useAppStore(s => s.fileTree);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, searchResults.length - 1));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
      }
      if (e.key === 'Enter' && searchResults[selectedIndex]) {
        handleResultClick(searchResults[selectedIndex]);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [searchResults, selectedIndex, onClose]);

  const handleQueryChange = useCallback((q: string) => {
    setQuery(q);
    setSearchQuery(q);
    setSelectedIndex(0);
  }, [setSearchQuery]);

  function findFileByPath(path: string, nodes: typeof fileTree): typeof fileTree[0] | null {
    for (const node of nodes) {
      if (node.path === path) return node;
      if (node.children) {
        const found = findFileByPath(path, node.children);
        if (found) return found;
      }
    }
    return null;
  }

  function handleResultClick(result: SearchResult) {
    if (result.type === 'commit') {
      const commit = commits.find(c => c.sha === result.sha);
      if (commit) setSelectedCommit(commit);
    } else if (result.type === 'file') {
      const file = findFileByPath(result.path ?? '', fileTree);
      if (file) setSelectedFile(file);
    } else if (result.type === 'author') {
      const authorId = result.id.replace('author-', '');
      setSelectedAuthor(authorId);
    }
    onClose();
  }

  const groupedResults = searchResults.reduce<Record<string, SearchResult[]>>((acc, result) => {
    if (!acc[result.type]) acc[result.type] = [];
    acc[result.type].push(result);
    return acc;
  }, {});

  const typeLabels: Record<string, string> = {
    commit: 'Commits',
    file: 'Files',
    author: 'Authors',
    code: 'Code',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[10vh]"
        onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.96 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-2xl glass-elevated rounded-2xl border border-[#30363d] shadow-2xl shadow-black/80 overflow-hidden mx-4"
        >
          {/* Input */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-[#30363d]">
            {isSearching ? (
              <Loader2 size={16} className="animate-spin text-[#7d8590] shrink-0" />
            ) : (
              <Search size={16} className="text-[#7d8590] shrink-0" />
            )}
            <input
              id="global-search-input"
              ref={inputRef}
              type="text"
              placeholder="Search files, commits, authors..."
              value={query}
              onChange={e => handleQueryChange(e.target.value)}
              className="flex-1 bg-transparent text-[#e6edf3] text-sm placeholder-[#484f58] focus:outline-none"
            />
            {query && (
              <button onClick={() => handleQueryChange('')}>
                <X size={14} className="text-[#484f58] hover:text-[#7d8590] transition-colors" />
              </button>
            )}
            <button
              onClick={onClose}
              className="flex items-center gap-1 text-[10px] text-[#484f58] hover:text-[#7d8590] transition-colors"
            >
              <kbd className="px-1.5 py-0.5 bg-[#30363d] rounded text-[10px]">ESC</kbd>
            </button>
          </div>

          {/* Results */}
          <div className="max-h-[60vh] overflow-y-auto">
            {!query && (
              <div className="px-4 py-8 text-center">
                <Search size={32} className="text-[#30363d] mx-auto mb-3" />
                <p className="text-sm text-[#7d8590]">Search across files, commits, and authors</p>
                <p className="text-xs text-[#484f58] mt-1">Use ↑↓ to navigate, Enter to select, Esc to close</p>
              </div>
            )}

            {query && searchResults.length === 0 && !isSearching && (
              <div className="px-4 py-8 text-center">
                <p className="text-sm text-[#7d8590]">No results for "<span className="text-[#e6edf3]">{query}</span>"</p>
              </div>
            )}

            {Object.entries(groupedResults).map(([type, results]) => (
              <div key={type}>
                <div className="px-4 py-2 border-b border-[#21262d]">
                  <span className="text-[10px] font-semibold text-[#484f58] uppercase tracking-wider">
                    {typeLabels[type] ?? type} ({results.length})
                  </span>
                </div>
                {results.map((result, idx) => {
                  const globalIdx = searchResults.indexOf(result);
                  return (
                    <SearchResultItem
                      key={result.id}
                      result={result}
                      isSelected={selectedIndex === globalIdx}
                      onClick={() => handleResultClick(result)}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Footer */}
          {searchResults.length > 0 && (
            <div className="flex items-center justify-between px-4 py-2 border-t border-[#30363d] bg-[#161b22]/50">
              <p className="text-[10px] text-[#484f58]">{searchResults.length} results</p>
              <div className="flex items-center gap-2 text-[10px] text-[#484f58]">
                <kbd className="px-1 py-0.5 bg-[#30363d] rounded">↑↓</kbd> navigate
                <kbd className="px-1 py-0.5 bg-[#30363d] rounded">↵</kbd> open
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
