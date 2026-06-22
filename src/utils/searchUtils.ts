import type { Commit, Author, FileNode, SearchResult } from '@/types';

/**
 * Fuzzy match: returns true if all chars of needle appear in haystack in order.
 */
function fuzzyMatch(needle: string, haystack: string): boolean {
  const n = needle.toLowerCase();
  const h = haystack.toLowerCase();
  let ni = 0;
  for (let hi = 0; hi < h.length && ni < n.length; hi++) {
    if (h[hi] === n[ni]) ni++;
  }
  return ni === n.length;
}

function scoreMatch(query: string, text: string): number {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 90;
  if (t.includes(q)) return 70;
  if (fuzzyMatch(q, t)) return 40;
  return 0;
}

function flattenFileTree(nodes: FileNode[]): FileNode[] {
  const result: FileNode[] = [];
  const traverse = (n: FileNode) => {
    result.push(n);
    if (n.children) n.children.forEach(traverse);
  };
  nodes.forEach(traverse);
  return result;
}

export function searchAll(
  query: string,
  commits: Commit[],
  authors: Author[],
  fileTree: FileNode[]
): SearchResult[] {
  const q = query.trim();
  if (!q) return [];

  const results: SearchResult[] = [];

  // Search commits
  commits.forEach(commit => {
    const msgScore = scoreMatch(q, commit.message);
    const shaScore = scoreMatch(q, commit.sha);
    const authorScore = scoreMatch(q, commit.authorName);
    const descScore = scoreMatch(q, commit.description);
    const maxScore = Math.max(msgScore, shaScore, authorScore, descScore);

    if (maxScore > 0) {
      results.push({
        id: `commit-${commit.id}`,
        type: 'commit',
        title: commit.message,
        subtitle: `by ${commit.authorName} · ${commit.shortSha}`,
        highlight: commit.description || commit.message,
        sha: commit.sha,
        timestamp: commit.timestamp,
        score: maxScore,
      });
    }
  });

  // Search authors
  authors.forEach(author => {
    const nameScore = scoreMatch(q, author.name);
    const userScore = scoreMatch(q, author.username);
    const emailScore = scoreMatch(q, author.email);
    const maxScore = Math.max(nameScore, userScore, emailScore);

    if (maxScore > 0) {
      results.push({
        id: `author-${author.id}`,
        type: 'author',
        title: author.name,
        subtitle: `${author.username} · ${author.commitCount} commits`,
        highlight: author.email,
        score: maxScore,
      });
    }
  });

  // Search files
  const allFiles = flattenFileTree(fileTree).filter(f => f.type === 'file');
  allFiles.forEach(file => {
    const nameScore = scoreMatch(q, file.name);
    const pathScore = scoreMatch(q, file.path);
    const maxScore = Math.max(nameScore, pathScore);

    if (maxScore > 0) {
      results.push({
        id: `file-${file.id}`,
        type: 'file',
        title: file.name,
        subtitle: file.path,
        highlight: file.lastCommitMessage ?? '',
        path: file.path,
        score: maxScore,
      });
    }
  });

  return results.sort((a, b) => b.score - a.score).slice(0, 30);
}

export function highlightText(text: string, query: string): string {
  if (!query.trim()) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}
