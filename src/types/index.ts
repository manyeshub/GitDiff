// =====================================================
// CORE ENTITY TYPES
// =====================================================

export interface Repository {
  id: string;
  name: string;
  fullName: string;
  description: string;
  url: string;
  cloneUrl: string;
  defaultBranch: string;
  isPrivate: boolean;
  language: string;
  stars: number;
  forks: number;
  watchers: number;
  openIssues: number;
  size: number;
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
  topics: string[];
  license: string;
}

export interface Branch {
  id: string;
  name: string;
  sha: string;
  isDefault: boolean;
  isProtected: boolean;
  aheadBy: number;
  behindBy: number;
  lastCommitMessage: string;
  lastCommitDate: string;
  lastCommitAuthor: string;
}

export interface Author {
  id: string;
  name: string;
  email: string;
  username: string;
  avatarUrl: string;
  avatarColor: string;
  commitCount: number;
  additions: number;
  deletions: number;
  firstCommit: string;
  lastCommit: string;
  role: string;
}

export interface Commit {
  id: string;
  sha: string;
  shortSha: string;
  message: string;
  description: string;
  authorId: string;
  authorName: string;
  authorEmail: string;
  authorAvatar: string;
  authorAvatarColor: string;
  timestamp: string;
  branch: string;
  additions: number;
  deletions: number;
  changedFiles: number;
  parents: string[];
  tags: string[];
  verified: boolean;
  filesChanged: CommitFile[];
}

export interface CommitFile {
  filename: string;
  status: 'added' | 'modified' | 'deleted' | 'renamed';
  additions: number;
  deletions: number;
  patch?: string;
}

export interface FileNode {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'directory';
  extension?: string;
  language?: string;
  size?: number;
  content?: string;
  lastModified?: string;
  lastCommitMessage?: string;
  lastCommitSha?: string;
  children?: FileNode[];
}

export interface DiffLine {
  type: 'added' | 'removed' | 'unchanged' | 'header';
  content: string;
  oldLineNumber?: number;
  newLineNumber?: number;
}

export interface DiffHunk {
  header: string;
  lines: DiffLine[];
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
}

export interface Diff {
  id: string;
  filename: string;
  status: 'added' | 'modified' | 'deleted' | 'renamed';
  additions: number;
  deletions: number;
  hunks: DiffHunk[];
  oldContent: string;
  newContent: string;
  language: string;
}

export interface ConflictSection {
  id: string;
  type: 'ours' | 'theirs' | 'base' | 'resolved';
  lines: string[];
  startLine: number;
  endLine: number;
}

export interface Conflict {
  id: string;
  filename: string;
  language: string;
  totalConflicts: number;
  resolvedConflicts: number;
  sections: ConflictSection[];
  oursLabel: string;
  theirsLabel: string;
  oursBranch: string;
  theirsBranch: string;
  baseContent: string;
  oursContent: string;
  theirsContent: string;
  resolvedContent: string;
  status: 'unresolved' | 'resolved' | 'partial';
}

export interface SearchResult {
  id: string;
  type: 'file' | 'commit' | 'author' | 'code';
  title: string;
  subtitle: string;
  highlight: string;
  path?: string;
  sha?: string;
  timestamp?: string;
  score: number;
}

export interface RepositorySettings {
  name: string;
  url: string;
  cloneUrl: string;
  currentBranch: string;
  description: string;
  defaultBranch: string;
  isPrivate: boolean;
  language: string;
  topics: string[];
  license: string;
  accessToken?: string;
}

// =====================================================
// UI STATE TYPES
// =====================================================

export interface PanelSizes {
  fileTree: number;
  codeViewer: number;
  timeline: number;
}

export interface ThemeState {
  mode: 'dark' | 'light';
  accentColor: string;
}

export type ViewMode = 'split' | 'inline';
export type TabView = 'code' | 'diff' | 'conflicts';
export type TimelineFilter = 'all' | 'byAuthor' | 'byBranch';

// =====================================================
// STORE TYPES
// =====================================================

export interface AppStore {
  // Repository
  repository: Repository | null;
  repositorySettings: RepositorySettings;

  // Branches
  branches: Branch[];
  selectedBranch: string;

  // Commits
  commits: Commit[];
  selectedCommit: Commit | null;
  filteredCommits: Commit[];

  // Authors
  authors: Author[];
  selectedAuthor: string | null;

  // Files
  fileTree: FileNode[];
  selectedFile: FileNode | null;
  expandedFolders: Set<string>;

  // Diff
  diffs: Diff[];
  selectedDiff: Diff | null;
  diffViewMode: ViewMode;

  // Conflicts
  conflicts: Conflict[];
  selectedConflict: Conflict | null;

  // Search
  searchQuery: string;
  searchResults: SearchResult[];
  isSearching: boolean;

  // UI
  activeTab: TabView;
  isTimelinePanelOpen: boolean;
  isFileTreeOpen: boolean;
  theme: ThemeState;

  // Actions
  setSelectedBranch: (branch: string) => void;
  setSelectedCommit: (commit: Commit | null) => void;
  setSelectedFile: (file: FileNode | null) => void;
  setSelectedAuthor: (authorId: string | null) => void;
  toggleFolder: (folderId: string) => void;
  setSearchQuery: (query: string) => void;
  setDiffViewMode: (mode: ViewMode) => void;
  setActiveTab: (tab: TabView) => void;
  setSelectedDiff: (diff: Diff | null) => void;
  setSelectedConflict: (conflict: Conflict | null) => void;
  updateRepositorySettings: (settings: Partial<RepositorySettings>) => void;
  resolveConflict: (conflictId: string, resolvedContent: string) => void;
  toggleTimelinePanel: () => void;
  toggleFileTree: () => void;
  initializeData: () => void;
}
