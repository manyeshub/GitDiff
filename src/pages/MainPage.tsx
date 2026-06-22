import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import {
  GitCommit, FileText, GitBranch, Users,
  Code, GitMerge, GitPullRequest, ChevronRight, Loader2
} from 'lucide-react';
import { FileTree } from '@/components/folderTree/FileTree';
import { CommitTimeline } from '@/components/timeline/CommitTimeline';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { useAppStore } from '@/store/useAppStore';
import type { TabView } from '@/types';

const CodeViewer = lazy(() => import('@/components/codeViewer/CodeViewer').then(m => ({ default: m.CodeViewer })));
const DiffViewer = lazy(() => import('@/components/diffViewer/DiffViewer').then(m => ({ default: m.DiffViewer })));
const ConflictResolver = lazy(() => import('@/components/conflictResolver/ConflictResolver').then(m => ({ default: m.ConflictResolver })));

function EditorLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3">
      <Loader2 size={24} className="animate-spin text-[#58a6ff]" />
      <span className="text-sm text-[#7d8590]">Loading editor...</span>
    </div>
  );
}

const TABS: { id: TabView; label: string; icon: React.ReactNode }[] = [
  { id: 'code',      label: 'Code',      icon: <Code size={14} /> },
  { id: 'diff',      label: 'Diff',      icon: <GitPullRequest size={14} /> },
  { id: 'conflicts', label: 'Conflicts', icon: <GitMerge size={14} /> },
];

export function MainPage() {
  const commits          = useAppStore(s => s.commits);
  const branches         = useAppStore(s => s.branches);
  const authors          = useAppStore(s => s.authors);
  const conflicts        = useAppStore(s => s.conflicts);
  const activeTab        = useAppStore(s => s.activeTab);
  const setActiveTab     = useAppStore(s => s.setActiveTab);
  const isFileTreeOpen   = useAppStore(s => s.isFileTreeOpen);
  const isTimelineOpen   = useAppStore(s => s.isTimelinePanelOpen);
  const toggleFileTree   = useAppStore(s => s.toggleFileTree);
  const toggleTimeline   = useAppStore(s => s.toggleTimelinePanel);
  const selectedCommit   = useAppStore(s => s.selectedCommit);

  const totalFiles           = 147;
  const unresolvedConflicts  = conflicts.filter(c => c.status !== 'resolved').length;

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] overflow-hidden bg-[#0d1117]">

      {/* ── DASHBOARD STATS BAR ──────────────────────────────────────────── */}
      {/* px-6 matches Navbar padding. py-4 gives 16px top/bottom breathing room. */}
      <div className="px-6 py-4 border-b border-[#30363d] bg-[#0d1117] shrink-0">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard title="Total Files"    value={totalFiles}       icon={<FileText size={20} />}    color="#58a6ff" trend="12 added"    trendUp delay={0}    />
          <StatsCard title="Branches"       value={branches.length}  icon={<GitBranch size={20} />}   color="#3fb950" trend="2 new"       trendUp delay={0.05} />
          <StatsCard title="Commits"        value={commits.length}   icon={<GitCommit size={20} />}   color="#bc8cff" trend="8 this week" trendUp delay={0.1}  />
          <StatsCard title="Contributors"   value={authors.length}   icon={<Users size={20} />}       color="#d29922" trend="stable"      trendUp delay={0.15} />
        </div>
      </div>

      {/* ── MAIN THREE-PANEL LAYOUT ──────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* FILE TREE PANEL — 260px wide */}
        <motion.div
          animate={{ width: isFileTreeOpen ? 260 : 0, opacity: isFileTreeOpen ? 1 : 0 }}
          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          className="shrink-0 overflow-hidden"
        >
          <div style={{ width: 260 }} className="h-full">
            <FileTree />
          </div>
        </motion.div>

        {/* FILE TREE TOGGLE GRIP */}
        <button
          id="toggle-file-tree"
          onClick={toggleFileTree}
          title={isFileTreeOpen ? 'Collapse file tree' : 'Expand file tree'}
          className="w-[5px] bg-[#161b22] border-r border-[#30363d] hover:bg-[#58a6ff]/20 hover:border-[#58a6ff]/40 transition-colors shrink-0 group flex items-center justify-center cursor-col-resize"
        >
          <ChevronRight
            size={10}
            className={`text-[#484f58] group-hover:text-[#58a6ff] transition-all ${isFileTreeOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {/* CENTER PANEL: Tabs + Editor */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* TAB BAR — h-11 (44px) gives comfortable click targets */}
          <div className="flex items-center border-b border-[#30363d] bg-[#0d1117] h-11 shrink-0 px-2 gap-1">
            {TABS.map(tab => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 h-8 px-4 text-sm font-medium rounded-md border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-[#58a6ff] text-[#e6edf3] bg-[#58a6ff]/8'
                    : 'border-transparent text-[#7d8590] hover:text-[#e6edf3] hover:bg-[#21262d]'
                }`}
              >
                {tab.icon}
                {tab.label}

                {/* Conflicts badge */}
                {tab.id === 'conflicts' && unresolvedConflicts > 0 && (
                  <span className="ml-0.5 min-w-[18px] h-[18px] px-1.5 flex items-center justify-center text-[10px] font-bold rounded-full bg-[#d29922]/20 text-[#d29922] border border-[#d29922]/30">
                    {unresolvedConflicts}
                  </span>
                )}

                {/* Diff changed-files badge */}
                {tab.id === 'diff' && selectedCommit && (
                  <span className="ml-0.5 min-w-[18px] h-[18px] px-1.5 flex items-center justify-center text-[10px] font-bold rounded-full bg-[#58a6ff]/15 text-[#58a6ff]">
                    {selectedCommit.changedFiles}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* EDITOR AREA */}
          <div className="flex-1 overflow-hidden">
            <Suspense fallback={<EditorLoader />}>
              {activeTab === 'code'      && <CodeViewer />}
              {activeTab === 'diff'      && <DiffViewer />}
              {activeTab === 'conflicts' && <ConflictResolver />}
            </Suspense>
          </div>
        </div>

        {/* TIMELINE TOGGLE GRIP */}
        <button
          id="toggle-timeline"
          onClick={toggleTimeline}
          title={isTimelineOpen ? 'Collapse timeline' : 'Expand timeline'}
          className="w-[5px] bg-[#161b22] border-l border-[#30363d] hover:bg-[#58a6ff]/20 hover:border-[#58a6ff]/40 transition-colors shrink-0 group flex items-center justify-center cursor-col-resize"
        >
          <ChevronRight
            size={10}
            className={`text-[#484f58] group-hover:text-[#58a6ff] transition-all ${isTimelineOpen ? '' : 'rotate-180'}`}
          />
        </button>

        {/* COMMIT TIMELINE PANEL — 300px wide */}
        <motion.div
          animate={{ width: isTimelineOpen ? 300 : 0, opacity: isTimelineOpen ? 1 : 0 }}
          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          className="shrink-0 overflow-hidden"
        >
          <div style={{ width: 300 }} className="h-full">
            <CommitTimeline />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
