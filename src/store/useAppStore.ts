import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type {
  AppStore,
  Repository,
  Branch,
  Commit,
  Author,
  FileNode,
  Diff,
  Conflict,
  SearchResult,
  RepositorySettings,
  ViewMode,
  TabView,
} from '@/types';
import repositoryData from '@/data/repository.json';
import branchesData from '@/data/branches.json';
import commitsData from '@/data/commits.json';
import authorsData from '@/data/authors.json';
import filesData from '@/data/files.json';
import { searchAll } from '@/utils/searchUtils';
import { generateDiffForCommit, generateConflicts } from '@/utils/diffParser';

const defaultRepositorySettings: RepositorySettings = {
  name: repositoryData.name,
  url: repositoryData.url,
  cloneUrl: repositoryData.cloneUrl,
  currentBranch: repositoryData.defaultBranch,
  description: repositoryData.description,
  defaultBranch: repositoryData.defaultBranch,
  isPrivate: repositoryData.isPrivate,
  language: repositoryData.language,
  topics: repositoryData.topics,
  license: repositoryData.license,
  accessToken: '',
};

export const useAppStore = create<AppStore>()(
  devtools(
    (set, get) => ({
      // ==============================
      // Initial State
      // ==============================
      repository: repositoryData as Repository,
      repositorySettings: defaultRepositorySettings,

      branches: branchesData as Branch[],
      selectedBranch: 'main',

      commits: commitsData as Commit[],
      selectedCommit: null,
      filteredCommits: (commitsData as Commit[]).filter(c => c.branch === 'main'),

      authors: authorsData as Author[],
      selectedAuthor: null,

      fileTree: filesData.tree as FileNode[],
      selectedFile: null,
      expandedFolders: new Set<string>(['src', 'src/components', 'src/pages']),

      diffs: [],
      selectedDiff: null,
      diffViewMode: 'split' as ViewMode,

      conflicts: generateConflicts(),
      selectedConflict: null,

      searchQuery: '',
      searchResults: [],
      isSearching: false,

      activeTab: 'code' as TabView,
      isTimelinePanelOpen: true,
      isFileTreeOpen: true,

      theme: {
        mode: 'dark',
        accentColor: '#58a6ff',
      },

      // ==============================
      // Actions
      // ==============================

      setSelectedBranch: (branch: string) => {
        const { commits } = get();
        const branchCommits = commits.filter(c => c.branch === branch || c.branch === 'main');
        set({
          selectedBranch: branch,
          filteredCommits: branchCommits,
          selectedCommit: null,
          selectedFile: null,
          selectedAuthor: null,
          diffs: [],
          selectedDiff: null,
        });
      },

      setSelectedCommit: (commit: Commit | null) => {
        if (!commit) {
          set({ selectedCommit: null, diffs: [], selectedDiff: null });
          return;
        }
        const diffs = generateDiffForCommit(commit);
        set({
          selectedCommit: commit,
          diffs,
          selectedDiff: diffs[0] ?? null,
          activeTab: 'diff',
        });
      },

      setSelectedFile: (file: FileNode | null) => {
        set({ selectedFile: file, activeTab: 'code' });
      },

      setSelectedAuthor: (authorId: string | null) => {
        const { commits, selectedBranch } = get();
        const branchCommits = commits.filter(c => c.branch === selectedBranch || c.branch === 'main');
        const filtered = authorId
          ? branchCommits.filter(c => c.authorId === authorId)
          : branchCommits;
        set({
          selectedAuthor: authorId,
          filteredCommits: filtered,
          selectedCommit: null,
        });
      },

      toggleFolder: (folderId: string) => {
        const { expandedFolders } = get();
        const newSet = new Set(expandedFolders);
        if (newSet.has(folderId)) {
          newSet.delete(folderId);
        } else {
          newSet.add(folderId);
        }
        set({ expandedFolders: newSet });
      },

      setSearchQuery: (query: string) => {
        const { commits, authors, fileTree } = get();
        if (!query.trim()) {
          set({ searchQuery: '', searchResults: [], isSearching: false });
          return;
        }
        set({ searchQuery: query, isSearching: true });
        const results = searchAll(query, commits as Commit[], authors as Author[], fileTree);
        set({ searchResults: results, isSearching: false });
      },

      setDiffViewMode: (mode: ViewMode) => {
        set({ diffViewMode: mode });
      },

      setActiveTab: (tab: TabView) => {
        set({ activeTab: tab });
      },

      setSelectedDiff: (diff: Diff | null) => {
        set({ selectedDiff: diff });
      },

      setSelectedConflict: (conflict: Conflict | null) => {
        set({ selectedConflict: conflict, activeTab: 'conflicts' });
      },

      updateRepositorySettings: (settings: Partial<RepositorySettings>) => {
        const { repositorySettings } = get();
        set({ repositorySettings: { ...repositorySettings, ...settings } });
      },

      resolveConflict: (conflictId: string, resolvedContent: string) => {
        const { conflicts } = get();
        const updatedConflicts = conflicts.map(c =>
          c.id === conflictId
            ? { ...c, resolvedContent, status: 'resolved' as const, resolvedConflicts: c.totalConflicts }
            : c
        );
        const resolvedConflict = updatedConflicts.find(c => c.id === conflictId) ?? null;
        set({ conflicts: updatedConflicts, selectedConflict: resolvedConflict });
      },

      toggleTimelinePanel: () => {
        set(state => ({ isTimelinePanelOpen: !state.isTimelinePanelOpen }));
      },

      toggleFileTree: () => {
        set(state => ({ isFileTreeOpen: !state.isFileTreeOpen }));
      },

      initializeData: () => {
        const commits = commitsData as Commit[];
        const mainCommits = commits.filter(c => c.branch === 'main');
        set({
          filteredCommits: mainCommits,
          selectedCommit: mainCommits[0] ?? null,
          conflicts: generateConflicts(),
        });
      },
    }),
    { name: 'GitDiff Store' }
  )
);
