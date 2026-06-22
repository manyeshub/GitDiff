import { useEffect, useRef, memo } from 'react';
import Editor from '@monaco-editor/react';
import { FileCode, AlertCircle, Loader2 } from 'lucide-react';
import type { FileNode } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { getLanguageFromExtension } from '@/utils/fileUtils';

const SAMPLE_CODE: Record<string, string> = {
  'src/components/common/Button.tsx': `import React from 'react';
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
};`,
  'src/store/useAppStore.ts': `import { create } from 'zustand';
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
);`,
  'src/utils/diffParser.ts': `import type { Commit, Diff, DiffHunk } from '@/types';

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
}`,
};

function generateDefaultContent(file: FileNode): string {
  if (SAMPLE_CODE[file.path]) return SAMPLE_CODE[file.path];
  const ext = file.extension ?? 'txt';
  const name = file.name.replace(/\.[^.]+$/, '');

  const templates: Record<string, string> = {
    tsx: `import React from 'react';\nimport { motion } from 'framer-motion';\n\ninterface ${name}Props {\n  className?: string;\n}\n\nexport const ${name}: React.FC<${name}Props> = ({ className = '' }) => {\n  return (\n    <motion.div\n      initial={{ opacity: 0 }}\n      animate={{ opacity: 1 }}\n      className={\`flex flex-col gap-4 \${className}\`}\n    >\n      <h2 className="text-xl font-semibold text-white">${name}</h2>\n      <p className="text-gray-400">Component content goes here.</p>\n    </motion.div>\n  );\n};\n`,
    ts: `/**\n * ${name} module\n */\n\nexport interface ${name}Config {\n  enabled: boolean;\n  timeout: number;\n  retries: number;\n}\n\nexport function initialize${name}(config: Partial<${name}Config> = {}): ${name}Config {\n  return {\n    enabled: true,\n    timeout: 5000,\n    retries: 3,\n    ...config,\n  };\n}\n`,
    json: `{\n  "name": "${name}",\n  "version": "1.0.0",\n  "description": "Configuration for ${name}",\n  "settings": {\n    "enabled": true,\n    "debug": false\n  }\n}\n`,
    md: `# ${name}\n\n## Overview\n\nThis document describes the ${name} module.\n\n## Usage\n\n\`\`\`typescript\nimport { ${name} } from './${name}';\n\nconst instance = new ${name}();\ninstance.initialize();\n\`\`\`\n\n## API\n\n### Methods\n\n- \`initialize()\`: Initializes the module\n- \`destroy()\`: Cleans up resources\n`,
    css: `/* ${name} Styles */\n\n.${name.toLowerCase()} {\n  display: flex;\n  flex-direction: column;\n  gap: 1rem;\n  padding: 1rem;\n  background: rgba(22, 27, 34, 0.8);\n  border: 1px solid #30363d;\n  border-radius: 0.75rem;\n  backdrop-filter: blur(12px);\n}\n\n.${name.toLowerCase()}__header {\n  font-size: 1rem;\n  font-weight: 600;\n  color: #e6edf3;\n}\n\n.${name.toLowerCase()}__content {\n  font-size: 0.875rem;\n  color: #7d8590;\n  line-height: 1.6;\n}\n`,
    yml: `# ${name} Configuration\nname: ${name}\nversion: '1.0'\n\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Setup Node.js\n        uses: actions/setup-node@v4\n        with:\n          node-version: '20'\n      - run: npm ci\n      - run: npm test\n`,
  };

  return templates[ext] ?? `// ${file.path}\n// Last modified: ${file.lastCommitMessage ?? 'Initial commit'}\n\nconsole.log('${name} module loaded');\n`;
}

interface CodeViewerProps {
  file?: FileNode;
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      <div className="w-16 h-16 rounded-2xl bg-[#21262d] border border-[#30363d] flex items-center justify-center mb-4">
        <FileCode size={28} className="text-[#30363d]" />
      </div>
      <h3 className="text-[#e6edf3] font-semibold mb-2">No file selected</h3>
      <p className="text-sm text-[#7d8590] max-w-48">
        Select a file from the explorer to view its contents
      </p>
    </div>
  );
}

export const CodeViewer = memo(function CodeViewer({ file }: CodeViewerProps) {
  const editorRef = useRef<unknown>(null);
  const selectedFile = useAppStore(s => s.selectedFile);
  const activeFile = file ?? selectedFile;

  const language = activeFile
    ? getLanguageFromExtension(activeFile.extension)
    : 'plaintext';

  const code = activeFile ? (activeFile.content ?? generateDefaultContent(activeFile)) : '';

  function handleEditorDidMount(editor: unknown) {
    editorRef.current = editor;
  }

  if (!activeFile) return <EmptyState />;

  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'ico'].includes(activeFile.extension ?? '')) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3">
        <AlertCircle size={32} className="text-[#7d8590]" />
        <p className="text-sm text-[#7d8590]">Binary file – preview not available</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* File header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#30363d] bg-[#161b22] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode size={13} className="text-[#58a6ff] shrink-0" />
          <span className="text-xs font-mono text-[#e6edf3] truncate">{activeFile.path}</span>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-[#484f58] shrink-0">
          <span className="px-1.5 py-0.5 bg-[#21262d] rounded font-mono">{language}</span>
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 overflow-hidden">
        <Editor
          language={language}
          value={code}
          theme="vs-dark"
          onMount={handleEditorDidMount}
          loading={
            <div className="flex items-center justify-center h-full">
              <Loader2 size={24} className="animate-spin text-[#58a6ff]" />
            </div>
          }
          options={{
            readOnly: true,
            minimap: { enabled: true, scale: 1 },
            fontSize: 13,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontLigatures: true,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            renderWhitespace: 'selection',
            smoothScrolling: true,
            cursorSmoothCaretAnimation: 'on',
            folding: true,
            foldingHighlight: true,
            lineDecorationsWidth: 4,
            padding: { top: 12, bottom: 12 },
            scrollbar: {
              vertical: 'visible',
              horizontal: 'visible',
              verticalScrollbarSize: 6,
              horizontalScrollbarSize: 6,
            },
          }}
        />
      </div>
    </div>
  );
});
