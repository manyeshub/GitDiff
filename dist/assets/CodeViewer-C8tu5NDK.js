import{_ as e,g as t,i as n,n as r,p as i,s as a,t as o,v as s}from"./index-BeOkftkL.js";import{t as c}from"./dist-DIfgR17C.js";var l=t(`file-code`,[[`path`,{d:`M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z`,key:`1oefj6`}],[`path`,{d:`M14 2v5a1 1 0 0 0 1 1h5`,key:`wfsgrz`}],[`path`,{d:`M10 12.5 8 15l2 2.5`,key:`1tg20x`}],[`path`,{d:`m14 12.5 2 2.5-2 2.5`,key:`yinavb`}]]),u=s(e(),1),d=n(),f={"src/components/common/Button.tsx":`import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center gap-2 font-medium rounded-lg transition-all duration-200';
  
  const variants = {
    primary: 'bg-blue-500 hover:bg-blue-400 text-white shadow-lg shadow-blue-500/20',
    secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-100 border border-gray-600',
    ghost: 'bg-transparent hover:bg-gray-800 text-gray-300 hover:text-white',
    danger: 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-500/20',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={\`\${baseStyles} \${variants[variant]} \${sizes[size]} \${className}\`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? <Loader2 className="animate-spin" size={14} /> : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </motion.button>
  );
};`,"src/store/useAppStore.ts":`import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { AppStore } from '@/types';

/**
 * Central Zustand store for all application state.
 * Uses devtools middleware for Redux DevTools integration.
 */
export const useAppStore = create<AppStore>()(
  devtools(
    (set, get) => ({
      // Repository state
      repository: null,
      selectedBranch: 'main',
      selectedCommit: null,
      selectedFile: null,
      
      // Actions
      setSelectedBranch: (branch: string) => {
        const { commits } = get();
        const filtered = commits.filter(c => c.branch === branch);
        set({ selectedBranch: branch, filteredCommits: filtered });
      },
      
      setSelectedCommit: (commit) => {
        set({ selectedCommit: commit, activeTab: 'diff' });
      },
    }),
    { name: 'GitDiff Store' }
  )
);`,"src/utils/diffParser.ts":`import type { Commit, Diff, DiffHunk } from '@/types';

/**
 * Generates diff objects for a given commit.
 * In production, this would call the Git API.
 */
export function generateDiffForCommit(commit: Commit): Diff[] {
  return commit.filesChanged.map((file, idx) => {
    const { old: oldContent, new: newContent } = getFileContent(file.filename);
    const hunks = createDiffHunks(oldContent, newContent);

    return {
      id: \`diff-\${commit.id}-\${idx}\`,
      filename: file.filename,
      status: file.status,
      additions: file.additions,
      deletions: file.deletions,
      hunks,
      oldContent,
      newContent,
      language: detectLanguage(file.filename),
    };
  });
}

function createDiffHunks(oldContent: string, newContent: string): DiffHunk[] {
  const oldLines = oldContent.split('\\n');
  const newLines = newContent.split('\\n');
  // ... diff algorithm implementation
  return [];
}`};function p(e){if(f[e.path])return f[e.path];let t=e.extension??`txt`,n=e.name.replace(/\.[^.]+$/,``);return{tsx:`import React from 'react';\nimport { motion } from 'framer-motion';\n\ninterface ${n}Props {\n  className?: string;\n}\n\nexport const ${n}: React.FC<${n}Props> = ({ className = '' }) => {\n  return (\n    <motion.div\n      initial={{ opacity: 0 }}\n      animate={{ opacity: 1 }}\n      className={\`flex flex-col gap-4 \${className}\`}\n    >\n      <h2 className="text-xl font-semibold text-white">${n}</h2>\n      <p className="text-gray-400">Component content goes here.</p>\n    </motion.div>\n  );\n};\n`,ts:`/**\n * ${n} module\n */\n\nexport interface ${n}Config {\n  enabled: boolean;\n  timeout: number;\n  retries: number;\n}\n\nexport function initialize${n}(config: Partial<${n}Config> = {}): ${n}Config {\n  return {\n    enabled: true,\n    timeout: 5000,\n    retries: 3,\n    ...config,\n  };\n}\n`,json:`{\n  "name": "${n}",\n  "version": "1.0.0",\n  "description": "Configuration for ${n}",\n  "settings": {\n    "enabled": true,\n    "debug": false\n  }\n}\n`,md:`# ${n}\n\n## Overview\n\nThis document describes the ${n} module.\n\n## Usage\n\n\`\`\`typescript\nimport { ${n} } from './${n}';\n\nconst instance = new ${n}();\ninstance.initialize();\n\`\`\`\n\n## API\n\n### Methods\n\n- \`initialize()\`: Initializes the module\n- \`destroy()\`: Cleans up resources\n`,css:`/* ${n} Styles */\n\n.${n.toLowerCase()} {\n  display: flex;\n  flex-direction: column;\n  gap: 1rem;\n  padding: 1rem;\n  background: rgba(22, 27, 34, 0.8);\n  border: 1px solid #30363d;\n  border-radius: 0.75rem;\n  backdrop-filter: blur(12px);\n}\n\n.${n.toLowerCase()}__header {\n  font-size: 1rem;\n  font-weight: 600;\n  color: #e6edf3;\n}\n\n.${n.toLowerCase()}__content {\n  font-size: 0.875rem;\n  color: #7d8590;\n  line-height: 1.6;\n}\n`,yml:`# ${n} Configuration\nname: ${n}\nversion: '1.0'\n\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Setup Node.js\n        uses: actions/setup-node@v4\n        with:\n          node-version: '20'\n      - run: npm ci\n      - run: npm test\n`}[t]??`// ${e.path}\n// Last modified: ${e.lastCommitMessage??`Initial commit`}\n\nconsole.log('${n} module loaded');\n`}function m(){return(0,d.jsxs)(`div`,{className:`flex flex-col items-center justify-center h-full text-center p-8`,children:[(0,d.jsx)(`div`,{className:`w-16 h-16 rounded-2xl bg-[#21262d] border border-[#30363d] flex items-center justify-center mb-4`,children:(0,d.jsx)(l,{size:28,className:`text-[#30363d]`})}),(0,d.jsx)(`h3`,{className:`text-[#e6edf3] font-semibold mb-2`,children:`No file selected`}),(0,d.jsx)(`p`,{className:`text-sm text-[#7d8590] max-w-48`,children:`Select a file from the explorer to view its contents`})]})}var h=(0,u.memo)(function({file:e}){let t=(0,u.useRef)(null),n=r(e=>e.selectedFile),s=e??n,f=s?o(s.extension):`plaintext`,h=s?s.content??p(s):``;function g(e){t.current=e}return s?[`png`,`jpg`,`jpeg`,`gif`,`svg`,`webp`,`ico`].includes(s.extension??``)?(0,d.jsxs)(`div`,{className:`flex flex-col items-center justify-center h-full gap-3`,children:[(0,d.jsx)(i,{size:32,className:`text-[#7d8590]`}),(0,d.jsx)(`p`,{className:`text-sm text-[#7d8590]`,children:`Binary file – preview not available`})]}):(0,d.jsxs)(`div`,{className:`h-full flex flex-col`,children:[(0,d.jsxs)(`div`,{className:`flex items-center justify-between px-3 py-2 border-b border-[#30363d] bg-[#161b22] shrink-0`,children:[(0,d.jsxs)(`div`,{className:`flex items-center gap-2 min-w-0`,children:[(0,d.jsx)(l,{size:13,className:`text-[#58a6ff] shrink-0`}),(0,d.jsx)(`span`,{className:`text-xs font-mono text-[#e6edf3] truncate`,children:s.path})]}),(0,d.jsx)(`div`,{className:`flex items-center gap-3 text-[10px] text-[#484f58] shrink-0`,children:(0,d.jsx)(`span`,{className:`px-1.5 py-0.5 bg-[#21262d] rounded font-mono`,children:f})})]}),(0,d.jsx)(`div`,{className:`flex-1 overflow-hidden`,children:(0,d.jsx)(c,{language:f,value:h,theme:`vs-dark`,onMount:g,loading:(0,d.jsx)(`div`,{className:`flex items-center justify-center h-full`,children:(0,d.jsx)(a,{size:24,className:`animate-spin text-[#58a6ff]`})}),options:{readOnly:!0,minimap:{enabled:!0,scale:1},fontSize:13,fontFamily:`'JetBrains Mono', 'Fira Code', monospace`,fontLigatures:!0,lineNumbers:`on`,scrollBeyondLastLine:!1,automaticLayout:!0,renderWhitespace:`selection`,smoothScrolling:!0,cursorSmoothCaretAnimation:`on`,folding:!0,foldingHighlight:!0,lineDecorationsWidth:4,padding:{top:12,bottom:12},scrollbar:{vertical:`visible`,horizontal:`visible`,verticalScrollbarSize:6,horizontalScrollbarSize:6}}})})]}):(0,d.jsx)(m,{})});export{h as CodeViewer};