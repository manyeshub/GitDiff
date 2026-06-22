# GitDiff — Repository Explorer & Code Comparison Platform

![GitDiff](https://img.shields.io/badge/GitDiff-v1.0.0-58a6ff?style=for-the-badge&logo=git&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white)

> A GitHub-inspired repository explorer and code comparison platform built as a university case study for ITM Skills University.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🗂️ **Expandable Folder Tree** | Nested file explorer with search, expand/collapse, and file type icons |
| 📅 **Version History Timeline** | Vertical commit timeline with author, hash, stats, and time |
| ⚔️ **Code Conflict Resolver** | Side-by-side conflict view with Keep Ours / Keep Theirs / Keep Both |
| 👁️ **Smooth Code Viewer** | Monaco Editor with syntax highlighting, minimap, and smooth scrolling |
| 🔍 **Fast Author Finder** | Filter commits instantly by developer without re-rendering |
| 🏠 **Repository Access Hub** | Central settings page for repo credentials and access tokens |
| 🎨 **Color-Coded Syntax** | Full syntax highlighting for 15+ languages via Monaco |
| 🌿 **Branch Switcher** | Dropdown to switch branches with ahead/behind counts |
| 🔎 **Global Search** | Real-time fuzzy search across files, commits, and authors |
| 📊 **Dashboard Analytics** | Animated counters for files, branches, commits, contributors |
| 🔀 **Monaco Diff Viewer** | Side-by-side and inline diff modes with color-coded changes |

---

## 🛠️ Tech Stack

- **React 19** — Latest React with concurrent features
- **TypeScript 5.8** — Strict typing throughout
- **Vite 8** — Lightning-fast build tooling
- **Tailwind CSS v4** — Utility-first styling with custom design tokens
- **Zustand 5** — Lightweight global state management
- **React Router v7** — Client-side routing
- **Monaco Editor** — VS Code's editor for code viewing and diffs
- **Framer Motion** — Smooth animations and transitions
- **Lucide React** — Beautiful consistent icons

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
# Clone the repository
git clone https://github.com/shubhammane/gitdiff-platform.git
cd gitdiff-platform

# Install dependencies
npm install

# Start development server
npm run dev
```

Open **http://localhost:5173** in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── branchSwitcher/    # Branch switcher dropdown
│   ├── codeViewer/        # Monaco code viewer
│   ├── conflictResolver/  # Merge conflict resolver
│   ├── dashboard/         # Stats cards with animations
│   ├── diffViewer/        # Monaco diff editor
│   ├── folderTree/        # Expandable file tree
│   ├── search/            # Global search modal
│   └── timeline/          # Commit timeline + author finder
├── data/                  # Realistic JSON data (50+ commits, 100+ files)
├── hooks/                 # Custom React hooks
├── layouts/               # AppShell + Navbar
├── pages/                 # Route-level page components
├── store/                 # Zustand state management
├── types/                 # TypeScript interfaces
└── utils/                 # Helpers (diff parser, search, dates)
```

---

## 🎨 Design System

The app uses a custom dark-mode design system inspired by GitHub, VS Code, and Linear:

- **Colors**: `#0d1117` base, `#58a6ff` accent blue, `#3fb950` green, `#f85149` red
- **Typography**: Inter (UI) + JetBrains Mono (code)
- **Effects**: Glassmorphism panels, gradient blobs, smooth micro-animations
- **Responsive**: Desktop, laptop, and tablet layouts

---

## 🗄️ Data

All data is stored in realistic JSON files under `src/data/`:

| File | Contents |
|---|---|
| `repository.json` | Repository metadata |
| `branches.json` | 6 branches with upstream info |
| `commits.json` | 50 commits across all branches |
| `authors.json` | 5 contributors with stats |
| `files.json` | 100+ files in nested tree structure |

---

## 📄 License

MIT © 2025 Shubham Mane — ITM Skills University
