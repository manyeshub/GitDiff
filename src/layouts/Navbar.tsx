import { Link, useLocation } from 'react-router-dom';
import { GitBranch, GitCommit, Search, Settings, Star, GitFork, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { BranchSwitcher } from '@/components/branchSwitcher/BranchSwitcher';
import { GlobalSearch } from '@/components/search/GlobalSearch';
import { useAppStore } from '@/store/useAppStore';

export function Navbar() {
  const location = useLocation();
  const [showSearch, setShowSearch] = useState(false);
  const repository = useAppStore(s => s.repository);
  const commits = useAppStore(s => s.commits);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(v => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const totalCommits = commits.length;
  const stars = repository?.stars ?? 0;
  const forks = repository?.forks ?? 0;
  const watchers = repository?.watchers ?? 0;

  return (
    <>
      {/* ── Navbar: h-14 (56px), px-6 horizontal padding, gap-4 between groups ── */}
      <header className="sticky top-0 z-50 border-b border-[#30363d] glass">
        <div className="flex items-center justify-between px-6 h-14 gap-4">

          {/* LEFT: Logo + Repo breadcrumb + stats */}
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <Link to="/explorer" className="flex items-center gap-2.5 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#58a6ff] to-[#bc8cff] flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
                <GitCommit size={15} className="text-white" />
              </div>
              <span className="font-bold text-[#e6edf3] text-base tracking-tight hidden sm:block">
                Git<span className="gradient-text">Diff</span>
              </span>
            </Link>

            {/* Divider */}
            <span className="text-[#30363d] text-lg font-light hidden sm:block select-none">/</span>

            {/* Repo name + badge */}
            <div className="flex items-center gap-2 min-w-0 hidden sm:flex">
              <span className="text-[#7d8590] text-sm truncate max-w-[200px]">
                {repository?.fullName ?? 'shubhammane/gitdiff-platform'}
              </span>
              <span className="px-2 py-0.5 text-[11px] rounded-full border border-[#30363d] text-[#7d8590] font-medium shrink-0">
                {repository?.isPrivate ? 'Private' : 'Public'}
              </span>
            </div>

            {/* Repo stat pills — lg+ only */}
            <div className="hidden lg:flex items-center gap-3 text-xs text-[#7d8590]">
              {[
                { icon: <Star size={12} />, val: stars.toLocaleString() },
                { icon: <GitFork size={12} />, val: forks.toLocaleString() },
                { icon: <Eye size={12} />, val: watchers.toLocaleString() },
              ].map(({ icon, val }, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1.5 hover:text-[#e6edf3] cursor-pointer transition-colors"
                >
                  {icon}
                  {val}
                </span>
              ))}
            </div>
          </div>

          {/* CENTER: Branch Switcher */}
          <div className="shrink-0">
            <BranchSwitcher />
          </div>

          {/* RIGHT: Search + Nav + commit count */}
          <div className="flex items-center gap-3 shrink-0">

            {/* Search trigger — 40px tall */}
            <motion.button
              id="global-search-trigger"
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowSearch(true)}
              className="flex items-center gap-2 h-10 px-3 rounded-lg border border-[#30363d] bg-[#161b22] text-[#7d8590] hover:text-[#e6edf3] hover:border-[#58a6ff]/40 transition-all text-sm whitespace-nowrap"
            >
              <Search size={14} className="shrink-0" />
              <span className="hidden md:block">Search...</span>
              <span className="hidden md:flex items-center gap-1 text-[11px] opacity-50 ml-1">
                <kbd className="px-1.5 py-0.5 bg-[#30363d] rounded text-[10px] font-mono">⌘</kbd>
                <kbd className="px-1.5 py-0.5 bg-[#30363d] rounded text-[10px] font-mono">K</kbd>
              </span>
            </motion.button>

            {/* Nav links */}
            <nav className="flex items-center gap-1">
              <NavLink
                to="/explorer"
                icon={<GitBranch size={14} />}
                label="Explorer"
                active={location.pathname === '/explorer'}
              />
              <NavLink
                to="/repository"
                icon={<Settings size={14} />}
                label="Settings"
                active={location.pathname === '/repository'}
              />
            </nav>

            {/* Commit count chip */}
            <div className="hidden lg:flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#21262d] border border-[#30363d] text-xs shrink-0">
              <GitCommit size={12} className="text-[#58a6ff]" />
              <span className="text-[#e6edf3] font-semibold">{totalCommits}</span>
              <span className="text-[#484f58]">commits</span>
            </div>
          </div>
        </div>
      </header>

      {showSearch && <GlobalSearch onClose={() => setShowSearch(false)} />}
    </>
  );
}

interface NavLinkProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
}

function NavLink({ to, icon, label, active }: NavLinkProps) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-2 h-8 px-3 rounded-lg text-sm font-medium transition-all ${
        active
          ? 'bg-[#58a6ff]/10 text-[#58a6ff] border border-[#58a6ff]/20'
          : 'text-[#7d8590] hover:text-[#e6edf3] hover:bg-[#21262d]'
      }`}
    >
      {icon}
      <span className="hidden md:block">{label}</span>
    </Link>
  );
}
