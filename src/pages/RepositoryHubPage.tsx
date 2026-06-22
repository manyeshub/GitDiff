import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings, GitBranch, Lock, Globe, Save, Check,
  Copy, Eye, EyeOff, AlertCircle, ExternalLink,
  Tag, Code, Star, GitFork
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

interface FieldProps {
  label: string;
  description?: string;
  children: React.ReactNode;
}

function Field({ label, description, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[#e6edf3]">{label}</label>
      {description && <p className="text-xs text-[#7d8590]">{description}</p>}
      {children}
    </div>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

function Input({ icon, className = '', ...props }: InputProps) {
  return (
    <div className="relative">
      {icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7d8590]">
          {icon}
        </div>
      )}
      <input
        {...props}
        className={`w-full bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-[#e6edf3] placeholder-[#484f58] focus:outline-none focus:border-[#58a6ff]/60 focus:ring-1 focus:ring-[#58a6ff]/20 transition-all py-2.5 ${icon ? 'pl-9 pr-4' : 'px-4'} ${className}`}
      />
    </div>
  );
}

function Textarea({ className = '', ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-[#e6edf3] placeholder-[#484f58] focus:outline-none focus:border-[#58a6ff]/60 focus:ring-1 focus:ring-[#58a6ff]/20 transition-all px-4 py-2.5 resize-none ${className}`}
    />
  );
}

export function RepositoryHubPage() {
  const { repositorySettings, updateRepositorySettings, repository, branches, commits, authors } = useAppStore(s => ({
    repositorySettings: s.repositorySettings,
    updateRepositorySettings: s.updateRepositorySettings,
    repository: s.repository,
    branches: s.branches,
    commits: s.commits,
    authors: s.authors,
  }));

  const [saved, setSaved] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(repositorySettings.cloneUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const totalAdditions = commits.reduce((s, c) => s + c.additions, 0);
  const totalDeletions = commits.reduce((s, c) => s + c.deletions, 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#0d1117] overflow-y-auto">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#58a6ff] to-[#bc8cff] flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Settings size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#e6edf3]">Repository Access Hub</h1>
              <p className="text-sm text-[#7d8590]">Manage your repository settings and access credentials</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Left: Settings form */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            {/* General Settings */}
            <motion.div variants={itemVariants} className="glass rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-[#e6edf3] mb-5 flex items-center gap-2">
                <Settings size={14} className="text-[#58a6ff]" />
                General Settings
              </h2>
              <div className="flex flex-col gap-4">
                <Field label="Repository Name" description="The name of your repository">
                  <Input
                    id="repo-name"
                    icon={<Code size={13} />}
                    value={repositorySettings.name}
                    onChange={e => updateRepositorySettings({ name: e.target.value })}
                    placeholder="my-repository"
                  />
                </Field>

                <Field label="Description" description="A short description of your repository">
                  <Textarea
                    id="repo-description"
                    value={repositorySettings.description}
                    onChange={e => updateRepositorySettings({ description: e.target.value })}
                    placeholder="Describe your repository..."
                    rows={3}
                  />
                </Field>

                <Field label="Repository URL">
                  <div className="flex gap-2">
                    <Input
                      id="repo-url"
                      icon={<Globe size={13} />}
                      value={repositorySettings.url}
                      onChange={e => updateRepositorySettings({ url: e.target.value })}
                      placeholder="https://github.com/user/repo"
                      className="flex-1"
                    />
                    <a
                      href={repositorySettings.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#30363d] bg-[#21262d] text-[#7d8590] hover:text-[#e6edf3] transition-colors text-sm shrink-0"
                    >
                      <ExternalLink size={13} />
                    </a>
                  </div>
                </Field>

                <Field label="Clone URL" description="Use this URL to clone the repository">
                  <div className="flex gap-2">
                    <Input
                      id="repo-clone-url"
                      value={repositorySettings.cloneUrl}
                      onChange={e => updateRepositorySettings({ cloneUrl: e.target.value })}
                      placeholder="https://github.com/user/repo.git"
                      className="flex-1 font-mono text-xs"
                    />
                    <button
                      onClick={handleCopyUrl}
                      className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#30363d] bg-[#21262d] text-[#7d8590] hover:text-[#e6edf3] transition-colors text-sm shrink-0"
                    >
                      {copiedUrl ? <Check size={13} className="text-[#3fb950]" /> : <Copy size={13} />}
                    </button>
                  </div>
                </Field>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Default Branch">
                    <div className="relative">
                      <GitBranch size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7d8590]" />
                      <select
                        id="repo-default-branch"
                        value={repositorySettings.defaultBranch}
                        onChange={e => updateRepositorySettings({ defaultBranch: e.target.value })}
                        className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-[#e6edf3] focus:outline-none focus:border-[#58a6ff]/60 transition-all py-2.5 pl-9 pr-4 appearance-none"
                      >
                        {branches.map(b => (
                          <option key={b.id} value={b.name}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                  </Field>

                  <Field label="Visibility">
                    <div className="flex gap-2">
                      {[
                        { label: 'Public', value: false, icon: <Globe size={12} />, color: '#3fb950' },
                        { label: 'Private', value: true, icon: <Lock size={12} />, color: '#d29922' },
                      ].map(opt => (
                        <button
                          key={opt.label}
                          onClick={() => updateRepositorySettings({ isPrivate: opt.value })}
                          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                            repositorySettings.isPrivate === opt.value
                              ? 'text-white border-transparent'
                              : 'border-[#30363d] text-[#7d8590] hover:text-[#e6edf3]'
                          }`}
                          style={
                            repositorySettings.isPrivate === opt.value
                              ? { backgroundColor: opt.color + '25', borderColor: opt.color + '50', color: opt.color }
                              : {}
                          }
                        >
                          {opt.icon}
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </Field>
                </div>

                <Field label="Topics" description="Space-separated topics for discovery">
                  <Input
                    id="repo-topics"
                    value={repositorySettings.topics.join(' ')}
                    onChange={e => updateRepositorySettings({ topics: e.target.value.split(' ').filter(Boolean) })}
                    placeholder="react typescript vite"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {repositorySettings.topics.map(topic => (
                      <span key={topic} className="flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-[#58a6ff]/10 text-[#58a6ff] border border-[#58a6ff]/20">
                        <Tag size={9} />
                        {topic}
                      </span>
                    ))}
                  </div>
                </Field>
              </div>
            </motion.div>

            {/* Access Token */}
            <motion.div variants={itemVariants} className="glass rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-[#e6edf3] mb-1 flex items-center gap-2">
                <Lock size={14} className="text-[#d29922]" />
                Access Credentials
              </h2>
              <p className="text-xs text-[#7d8590] mb-5">Store access tokens securely for API operations.</p>

              <div className="flex flex-col gap-4">
                <Field label="Personal Access Token">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7d8590]" />
                      <input
                        id="access-token"
                        type={showToken ? 'text' : 'password'}
                        value={repositorySettings.accessToken ?? ''}
                        onChange={e => updateRepositorySettings({ accessToken: e.target.value })}
                        placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                        className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-[#e6edf3] placeholder-[#484f58] focus:outline-none focus:border-[#58a6ff]/60 transition-all py-2.5 pl-9 pr-10 font-mono"
                      />
                      <button
                        onClick={() => setShowToken(!showToken)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#484f58] hover:text-[#7d8590] transition-colors"
                      >
                        {showToken ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                    </div>
                  </div>
                </Field>

                <div className="flex items-start gap-2 p-3 rounded-lg bg-[#d29922]/5 border border-[#d29922]/20">
                  <AlertCircle size={13} className="text-[#d29922] mt-0.5 shrink-0" />
                  <p className="text-xs text-[#d29922]">
                    Tokens are stored locally and never transmitted to external servers.
                    Ensure you use tokens with minimal required permissions.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Save button */}
            <motion.div variants={itemVariants} className="flex justify-end">
              <motion.button
                id="save-settings-btn"
                whileTap={{ scale: 0.97 }}
                onClick={handleSave}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  saved
                    ? 'bg-[#3fb950] text-white shadow-lg shadow-green-500/20'
                    : 'bg-[#58a6ff] hover:bg-[#79b8ff] text-white shadow-lg shadow-blue-500/20'
                }`}
              >
                {saved ? <Check size={14} /> : <Save size={14} />}
                {saved ? 'Saved!' : 'Save Changes'}
              </motion.button>
            </motion.div>
          </div>

          {/* Right: Stats sidebar */}
          <div className="flex flex-col gap-5">
            {/* Repo stats */}
            <motion.div variants={itemVariants} className="glass rounded-2xl p-5">
              <h3 className="text-xs font-semibold text-[#7d8590] uppercase tracking-wider mb-4">Repository Stats</h3>
              <div className="flex flex-col gap-3">
                {[
                  { label: 'Stars', value: repository?.stars.toLocaleString() ?? '0', icon: <Star size={12} className="text-[#d29922]" /> },
                  { label: 'Forks', value: repository?.forks.toLocaleString() ?? '0', icon: <GitFork size={12} className="text-[#58a6ff]" /> },
                  { label: 'Commits', value: commits.length.toString(), icon: <Code size={12} className="text-[#bc8cff]" /> },
                  { label: 'Contributors', value: authors.length.toString(), icon: <Settings size={12} className="text-[#3fb950]" /> },
                  { label: 'Lines Added', value: `+${totalAdditions.toLocaleString()}`, icon: <Check size={12} className="text-[#3fb950]" /> },
                  { label: 'Lines Removed', value: `-${totalDeletions.toLocaleString()}`, icon: <AlertCircle size={12} className="text-[#f85149]" /> },
                ].map(stat => (
                  <div key={stat.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-[#7d8590]">
                      {stat.icon}
                      {stat.label}
                    </div>
                    <span className="text-xs font-semibold text-[#e6edf3]">{stat.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Contributors */}
            <motion.div variants={itemVariants} className="glass rounded-2xl p-5">
              <h3 className="text-xs font-semibold text-[#7d8590] uppercase tracking-wider mb-4">Contributors</h3>
              <div className="flex flex-col gap-2.5">
                {authors.map(author => (
                  <div key={author.id} className="flex items-center gap-2.5">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                      style={{ backgroundColor: author.avatarColor }}
                    >
                      {author.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#e6edf3] truncate">{author.name}</p>
                      <p className="text-[10px] text-[#484f58]">{author.role}</p>
                    </div>
                    <span className="text-[10px] font-mono text-[#7d8590] shrink-0">{author.commitCount}c</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Language */}
            <motion.div variants={itemVariants} className="glass rounded-2xl p-5">
              <h3 className="text-xs font-semibold text-[#7d8590] uppercase tracking-wider mb-4">Primary Language</h3>
              <div className="flex items-center gap-2.5">
                <div className="w-3 h-3 rounded-full bg-[#3178c6]" />
                <span className="text-sm font-semibold text-[#e6edf3]">{repositorySettings.language}</span>
                <span className="ml-auto text-xs text-[#7d8590]">94%</span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-[#21262d] overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#3178c6] to-[#bc8cff] rounded-full" style={{ width: '94%' }} />
              </div>
              <p className="mt-2 text-[10px] text-[#484f58]">License: {repositorySettings.license}</p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
