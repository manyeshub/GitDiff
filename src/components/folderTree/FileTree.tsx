import React, { useState, useMemo, useCallback, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight, ChevronDown, File, Folder, FolderOpen,
  Search, X
} from 'lucide-react';
import type { FileNode } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { getFileIconColor } from '@/utils/fileUtils';

// File extension to icon emoji mapping
function getFileEmoji(extension?: string): string {
  const map: Record<string, string> = {
    ts: '🔷', tsx: '🔷', js: '📜', jsx: '📜',
    py: '🐍', java: '☕', c: '⚙️', cpp: '⚙️',
    json: '📦', md: '📝', css: '🎨', scss: '🎨',
    html: '🌐', svg: '🖼️', yml: '⚙️', yaml: '⚙️',
    sh: '💻', sql: '🗃️', rs: '🦀', go: '🐹',
    rb: '💎', php: '🐘', swift: '🦉', kt: '🟣',
  };
  return map[extension?.toLowerCase() ?? ''] ?? '📄';
}

interface TreeNodeProps {
  node: FileNode;
  depth: number;
  searchQuery: string;
}

const TreeNode = memo(function TreeNode({ node, depth, searchQuery }: TreeNodeProps) {
  const selectedFile = useAppStore(s => s.selectedFile);
  const expandedFolders = useAppStore(s => s.expandedFolders);
  const toggleFolder = useAppStore(s => s.toggleFolder);
  const setSelectedFile = useAppStore(s => s.setSelectedFile);

  const isExpanded = expandedFolders.has(node.id);
  const isSelected = selectedFile?.id === node.id;
  const isDir = node.type === 'directory';

  const matchesSearch = searchQuery
    ? node.name.toLowerCase().includes(searchQuery.toLowerCase())
    : true;

  const hasMatchingChild = useCallback((n: FileNode): boolean => {
    if (!n.children) return false;
    return n.children.some(
      child =>
        child.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        hasMatchingChild(child)
    );
  }, [searchQuery]);

  if (searchQuery && !matchesSearch && !(isDir && hasMatchingChild(node))) {
    return null;
  }

  const indent = depth * 12;

  const handleClick = () => {
    if (isDir) {
      toggleFolder(node.id);
    } else {
      setSelectedFile(node);
    }
  };

  const color = !isDir ? getFileIconColor(node.extension) : undefined;

  return (
    <div>
      <motion.button
        id={`tree-node-${node.id.replace(/[^a-zA-Z0-9]/g, '-')}`}
        whileHover={{ x: 1 }}
        onClick={handleClick}
        className={`w-full flex items-center gap-1.5 py-1 px-2 rounded-md text-left transition-all group ${
          isSelected
            ? 'bg-[#58a6ff]/15 text-[#58a6ff]'
            : 'text-[#cdd9e5] hover:bg-[#30363d]/60 hover:text-[#e6edf3]'
        }`}
        style={{ paddingLeft: `${indent + 8}px` }}
      >
        {/* Expand/Collapse chevron */}
        {isDir ? (
          <span className="w-4 h-4 flex items-center justify-center shrink-0 text-[#7d8590]">
            {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
        ) : (
          <span className="w-4 shrink-0" />
        )}

        {/* Icon */}
        {isDir ? (
          isExpanded ? (
            <FolderOpen size={14} className="text-[#d29922] shrink-0" />
          ) : (
            <Folder size={14} className="text-[#d29922] shrink-0" />
          )
        ) : (
          <span className="text-sm leading-none shrink-0" style={{ color }}>
            {getFileEmoji(node.extension)}
          </span>
        )}

        {/* Name */}
        <span className={`text-xs truncate ${isDir ? 'font-medium' : ''}`}>
          {searchQuery && node.name.toLowerCase().includes(searchQuery.toLowerCase())
            ? highlightMatch(node.name, searchQuery)
            : node.name}
        </span>

        {/* Extension tag */}
        {!isDir && node.extension && (
          <span className="ml-auto text-[10px] text-[#484f58] group-hover:text-[#7d8590] shrink-0 font-mono">
            .{node.extension}
          </span>
        )}
      </motion.button>

      {/* Children */}
      <AnimatePresence initial={false}>
        {isDir && isExpanded && node.children && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.15 }}
          >
            {node.children.map(child => (
              <TreeNode
                key={child.id}
                node={child}
                depth={depth + 1}
                searchQuery={searchQuery}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

function highlightMatch(text: string, query: string): React.ReactNode {
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-[#d29922]/40 text-[#e6edf3] rounded-sm px-0.5">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function countFiles(nodes: FileNode[]): number {
  let count = 0;
  function traverse(n: FileNode) {
    if (n.type === 'file') count++;
    if (n.children) n.children.forEach(traverse);
  }
  nodes.forEach(traverse);
  return count;
}

export function FileTree() {
  const [searchQuery, setSearchQuery] = useState('');
  const fileTree = useAppStore(s => s.fileTree);
  const selectedFile = useAppStore(s => s.selectedFile);

  const fileCount = useMemo(() => countFiles(fileTree), [fileTree]);

  return (
    <div className="flex flex-col h-full bg-[#161b22] border-r border-[#30363d]">
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-[#30363d] shrink-0">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Folder size={13} className="text-[#d29922]" />
            <span className="text-xs font-semibold text-[#e6edf3] uppercase tracking-wider">Files</span>
          </div>
          <span className="text-[10px] text-[#484f58] bg-[#21262d] px-2 py-0.5 rounded-full">
            {fileCount}
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#484f58]" />
          <input
            id="file-tree-search"
            type="text"
            placeholder="Filter files..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-7 py-1.5 bg-[#0d1117] border border-[#30363d] rounded-md text-xs text-[#e6edf3] placeholder-[#484f58] focus:outline-none focus:border-[#58a6ff]/50 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#484f58] hover:text-[#7d8590]"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Selected file indicator */}
      {selectedFile && (
        <div className="px-3 py-1.5 border-b border-[#30363d] bg-[#58a6ff]/5 shrink-0">
          <p className="text-[10px] text-[#58a6ff] truncate font-mono">{selectedFile.path}</p>
        </div>
      )}

      {/* Tree */}
      <div className="flex-1 overflow-y-auto py-1">
        {fileTree.map(node => (
          <TreeNode key={node.id} node={node} depth={0} searchQuery={searchQuery} />
        ))}
      </div>
    </div>
  );
}
