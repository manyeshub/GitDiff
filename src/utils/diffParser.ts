import type { Commit, Diff, DiffHunk, DiffLine, Conflict } from '@/types';

const SAMPLE_FILE_CONTENTS: Record<string, { old: string; new: string; language: string }> = {
  'src/components/common/Button.tsx': {
    language: 'typescript',
    old: `import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  disabled = false,
  className = '',
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={\`px-4 py-2 rounded \${className}\`}
    >
      {children}
    </button>
  );
};`,
    new: `import React from 'react';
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
  const variants = {
    primary: 'bg-blue-500 hover:bg-blue-400 text-white',
    secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-100',
    ghost: 'bg-transparent hover:bg-gray-800 text-gray-300',
    danger: 'bg-red-600 hover:bg-red-500 text-white',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={\`inline-flex items-center gap-2 font-medium rounded-lg \${variants[variant]} \${sizes[size]} \${className}\`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? <Loader2 className="animate-spin" size={14} /> : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </motion.button>
  );
};`,
  },
  'src/utils/diffParser.ts': {
    language: 'typescript',
    old: `export function parseDiffHunk(hunk: string): DiffLine[] {
  const lines = hunk.split('\\n');
  let oldLine = 0;
  let newLine = 0;

  return lines.map(line => {
    if (line.startsWith('+')) {
      newLine++;
      return { type: 'added', content: line.slice(1), newLineNumber: newLine };
    } else if (line.startsWith('-')) {
      oldLine++;
      return { type: 'removed', content: line.slice(1), oldLineNumber: oldLine };
    } else {
      oldLine++;
      newLine++;
      return { type: 'unchanged', content: line, oldLineNumber: oldLine, newLineNumber: newLine };
    }
  });
}`,
    new: `export function parseDiffHunk(hunk: string, startOld = 1, startNew = 1): DiffLine[] {
  const lines = hunk.split('\\n');
  let oldLine = startOld;
  let newLine = startNew;

  return lines
    .filter(line => line !== '\\\\ No newline at end of file')
    .map(line => {
      if (line.startsWith('+')) {
        return { type: 'added' as const, content: line.slice(1), newLineNumber: newLine++ };
      } else if (line.startsWith('-')) {
        return { type: 'removed' as const, content: line.slice(1), oldLineNumber: oldLine++ };
      } else {
        const lineObj = {
          type: 'unchanged' as const,
          content: line.startsWith(' ') ? line.slice(1) : line,
          oldLineNumber: oldLine++,
          newLineNumber: newLine++,
        };
        return lineObj;
      }
    });
}`,
  },
};

function getFileContent(filename: string): { old: string; new: string; language: string } {
  return (
    SAMPLE_FILE_CONTENTS[filename] ?? {
      language: detectLanguage(filename),
      old: generatePlaceholderCode(filename, 'old'),
      new: generatePlaceholderCode(filename, 'new'),
    }
  );
}

function detectLanguage(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const langMap: Record<string, string> = {
    ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript',
    py: 'python', java: 'java', c: 'c', cpp: 'cpp', cs: 'csharp',
    json: 'json', md: 'markdown', css: 'css', html: 'html', yml: 'yaml', yaml: 'yaml',
  };
  return langMap[ext] ?? 'plaintext';
}

function generatePlaceholderCode(filename: string, version: 'old' | 'new'): string {
  const name = filename.split('/').pop()?.replace(/\.[^.]+$/, '') ?? 'Module';
  if (version === 'old') {
    return `// ${name} - v1.0
export interface ${name}Props {
  id: string;
  name: string;
  value: number;
}

export function process${name}(props: ${name}Props): string {
  const result = props.name + '_' + props.value;
  return result;
}

export const ${name}Config = {
  timeout: 3000,
  retries: 2,
  version: '1.0.0',
};`;
  }
  return `// ${name} - v2.0 (refactored)
import { logger } from '@/utils/logger';

export interface ${name}Props {
  id: string;
  name: string;
  value: number;
  metadata?: Record<string, unknown>;
}

export function process${name}(props: ${name}Props): string {
  logger.debug('Processing ${name}', props);
  const result = \`\${props.name}_\${props.value}\`;
  return result;
}

export const ${name}Config = {
  timeout: 5000,
  retries: 3,
  version: '2.0.0',
  enableCache: true,
};`;
}

function createDiffHunks(oldContent: string, newContent: string): DiffHunk[] {
  const oldLines = oldContent.split('\n');
  const newLines = newContent.split('\n');
  const lines: DiffLine[] = [];

  let oldIdx = 0;
  let newIdx = 0;
  const maxLen = Math.max(oldLines.length, newLines.length);

  while (oldIdx < oldLines.length || newIdx < newLines.length) {
    const ol = oldLines[oldIdx];
    const nl = newLines[newIdx];

    if (ol === nl) {
      lines.push({ type: 'unchanged', content: ol ?? '', oldLineNumber: oldIdx + 1, newLineNumber: newIdx + 1 });
      oldIdx++;
      newIdx++;
    } else if (oldIdx < oldLines.length && (newIdx >= newLines.length || ol !== nl)) {
      lines.push({ type: 'removed', content: ol ?? '', oldLineNumber: oldIdx + 1 });
      oldIdx++;
    } else {
      lines.push({ type: 'added', content: nl ?? '', newLineNumber: newIdx + 1 });
      newIdx++;
    }
  }

  return [{
    header: `@@ -1,${oldLines.length} +1,${newLines.length} @@`,
    lines,
    oldStart: 1,
    oldLines: oldLines.length,
    newStart: 1,
    newLines: newLines.length,
  }];
}

export function generateDiffForCommit(commit: Commit): Diff[] {
  return commit.filesChanged.slice(0, 5).map((file, idx) => {
    const { old: oldContent, new: newContent, language } = getFileContent(file.filename);
    const hunks = createDiffHunks(oldContent, newContent);
    return {
      id: `diff-${commit.id}-${idx}`,
      filename: file.filename,
      status: file.status,
      additions: file.additions,
      deletions: file.deletions,
      hunks,
      oldContent,
      newContent,
      language,
    };
  });
}

export function generateConflicts(): Conflict[] {
  return [
    {
      id: 'conflict-001',
      filename: 'src/services/authService.ts',
      language: 'typescript',
      totalConflicts: 2,
      resolvedConflicts: 0,
      oursLabel: 'HEAD (feature/auth-login)',
      theirsLabel: 'develop',
      oursBranch: 'feature/auth-login',
      theirsBranch: 'develop',
      status: 'unresolved',
      resolvedContent: '',
      baseContent: `import { User } from '@/types';

export async function login(email: string, password: string): Promise<User> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return response.json();
}`,
      oursContent: `import { User, AuthToken } from '@/types';
import { validateEmail } from '@/utils/validation';

export async function login(email: string, password: string): Promise<{ user: User; token: AuthToken }> {
  if (!validateEmail(email)) {
    throw new Error('Invalid email format');
  }
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) throw new Error('Authentication failed');
  return response.json();
}`,
      theirsContent: `import { User } from '@/types';
import { logger } from '@/utils/logger';

export async function login(email: string, password: string): Promise<User> {
  logger.info('Login attempt', { email });
  const response = await fetch('/api/v2/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-API-Version': '2' },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) throw new Error('Login failed');
  const data = await response.json();
  logger.info('Login successful', { userId: data.id });
  return data;
}`,
      sections: [
        {
          id: 'section-001-1',
          type: 'ours',
          lines: [
            "import { User, AuthToken } from '@/types';",
            "import { validateEmail } from '@/utils/validation';",
            '',
            'export async function login(email: string, password: string): Promise<{ user: User; token: AuthToken }> {',
            '  if (!validateEmail(email)) {',
            "    throw new Error('Invalid email format');",
            '  }',
          ],
          startLine: 1,
          endLine: 7,
        },
        {
          id: 'section-001-2',
          type: 'theirs',
          lines: [
            "import { User } from '@/types';",
            "import { logger } from '@/utils/logger';",
            '',
            'export async function login(email: string, password: string): Promise<User> {',
            "  logger.info('Login attempt', { email });",
          ],
          startLine: 1,
          endLine: 5,
        },
      ],
    },
    {
      id: 'conflict-002',
      filename: 'src/components/dashboard/StatsCard.tsx',
      language: 'typescript',
      totalConflicts: 1,
      resolvedConflicts: 0,
      oursLabel: 'HEAD (develop)',
      theirsLabel: 'feature/dashboard-redesign',
      oursBranch: 'develop',
      theirsBranch: 'feature/dashboard-redesign',
      status: 'unresolved',
      resolvedContent: '',
      baseContent: `export const StatsCard = ({ title, value }: { title: string; value: number }) => (
  <div className="p-4 bg-gray-800 rounded">
    <h3>{title}</h3>
    <p>{value}</p>
  </div>
);`,
      oursContent: `import { motion } from 'framer-motion';

export const StatsCard = ({ title, value, icon, trend }: StatsCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="p-6 bg-gray-800/60 backdrop-blur rounded-xl border border-gray-700"
  >
    <div className="flex items-center justify-between mb-3">
      <span className="text-gray-400 text-sm">{title}</span>
      {icon}
    </div>
    <p className="text-3xl font-bold text-white">{value.toLocaleString()}</p>
    <span className="text-green-400 text-xs">{trend}</span>
  </motion.div>
);`,
      theirsContent: `import { TrendingUp } from 'lucide-react';

export const StatsCard = ({ title, value, color = 'blue' }: StatsCardProps) => (
  <div className={\`p-5 bg-\${color}-900/20 border border-\${color}-700/30 rounded-xl\`}>
    <div className="flex items-center gap-2 mb-2">
      <TrendingUp size={16} className={\`text-\${color}-400\`} />
      <span className="text-gray-300 text-sm font-medium">{title}</span>
    </div>
    <p className="text-2xl font-semibold">{value.toLocaleString()}</p>
  </div>
);`,
      sections: [
        {
          id: 'section-002-1',
          type: 'ours',
          lines: [
            "import { motion } from 'framer-motion';",
            '',
            'export const StatsCard = ({ title, value, icon, trend }: StatsCardProps) => (',
            '  <motion.div',
            '    initial={{ opacity: 0, y: 20 }}',
            '    animate={{ opacity: 1, y: 0 }}',
          ],
          startLine: 1,
          endLine: 6,
        },
        {
          id: 'section-002-2',
          type: 'theirs',
          lines: [
            "import { TrendingUp } from 'lucide-react';",
            '',
            "export const StatsCard = ({ title, value, color = 'blue' }: StatsCardProps) => (",
            "  <div className={`p-5 bg-${color}-900/20 border border-${color}-700/30 rounded-xl`}>",
          ],
          startLine: 1,
          endLine: 4,
        },
      ],
    },
  ];
}
