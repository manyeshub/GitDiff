/**
 * Get Monaco language identifier from file extension
 */
export function getLanguageFromExtension(extension: string | undefined): string {
  if (!extension) return 'plaintext';
  const map: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    mjs: 'javascript',
    cjs: 'javascript',
    py: 'python',
    java: 'java',
    c: 'c',
    cpp: 'cpp',
    cc: 'cpp',
    cxx: 'cpp',
    h: 'c',
    hpp: 'cpp',
    cs: 'csharp',
    go: 'go',
    rs: 'rust',
    rb: 'ruby',
    php: 'php',
    swift: 'swift',
    kt: 'kotlin',
    json: 'json',
    jsonc: 'json',
    md: 'markdown',
    mdx: 'markdown',
    css: 'css',
    scss: 'scss',
    less: 'less',
    html: 'html',
    htm: 'html',
    xml: 'xml',
    svg: 'xml',
    yml: 'yaml',
    yaml: 'yaml',
    toml: 'toml',
    sh: 'shell',
    bash: 'shell',
    zsh: 'shell',
    sql: 'sql',
    graphql: 'graphql',
    gql: 'graphql',
    dockerfile: 'dockerfile',
    makefile: 'makefile',
    gitignore: 'plaintext',
    env: 'plaintext',
    txt: 'plaintext',
  };
  return map[extension.toLowerCase()] ?? 'plaintext';
}

/**
 * Get language from file path/name
 */
export function getLanguageFromPath(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase();
  const basename = filePath.split('/').pop()?.toLowerCase();

  if (basename === 'dockerfile') return 'dockerfile';
  if (basename === 'makefile') return 'makefile';

  return getLanguageFromExtension(ext);
}

/**
 * Format file size in human-readable form
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Get file icon color based on extension
 */
export function getFileIconColor(extension: string | undefined): string {
  const colorMap: Record<string, string> = {
    ts: '#3178c6',
    tsx: '#3178c6',
    js: '#f7df1e',
    jsx: '#61dafb',
    py: '#3572A5',
    java: '#b07219',
    c: '#555555',
    cpp: '#f34b7d',
    cs: '#178600',
    go: '#00ADD8',
    rs: '#dea584',
    rb: '#701516',
    php: '#4F5D95',
    swift: '#ffac45',
    kt: '#A97BFF',
    json: '#cbcb41',
    md: '#083fa1',
    css: '#563d7c',
    scss: '#c6538c',
    html: '#e34c26',
    xml: '#0060ac',
    yml: '#cb171e',
    yaml: '#cb171e',
    sql: '#e38c00',
    sh: '#89e051',
    svg: '#FFB13B',
  };
  return colorMap[extension?.toLowerCase() ?? ''] ?? '#7d8590';
}
