export interface QuotationFile {
  name: string;
  relativePath: string;
  ext: string;
  size: number;
}

export type QuotationFilterType = 'all' | 'pdf' | 'pptx' | 'docx' | 'other';

const PRIMARY_EXTENSIONS = new Set(['pdf', 'pptx', 'docx']);
const PREVIEWABLE_EXTENSIONS = new Set([
  'pdf',
  'html',
  'htm',
  'png',
  'jpg',
  'jpeg',
  'webp',
  'svg',
  'txt',
]);

export function normalizeSearchText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function toTokenSearchable(value: string): string {
  return value
    .toLowerCase()
    .replace(/[._\[\](),-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf('.');
  return lastDot > 0 ? fileName.slice(0, lastDot) : fileName;
}

function matchesExtensionFilter(ext: string, filter: QuotationFilterType): boolean {
  const normalizedExt = ext.toLowerCase();
  if (filter === 'all') return true;
  if (filter === 'other') return !PRIMARY_EXTENSIONS.has(normalizedExt);
  return normalizedExt === filter;
}

export function searchQuotationFiles(
  files: readonly QuotationFile[],
  query: string,
  extFilter: QuotationFilterType = 'all'
): QuotationFile[] {
  const normalizedQuery = normalizeSearchText(query);
  const queryTokens = toTokenSearchable(query)
    .split(' ')
    .filter(Boolean);

  const filtered = files.filter((file) => matchesExtensionFilter(file.ext, extFilter));
  if (!normalizedQuery && queryTokens.length === 0) {
    return [...filtered];
  }

  const scored: Array<{ file: QuotationFile; score: number }> = [];

  for (const file of filtered) {
    const rawName = normalizeSearchText(file.name);
    const rawStem = normalizeSearchText(stripExtension(file.name));
    const rawPath = normalizeSearchText(file.relativePath);
    const tokenHaystack = `${rawPath} ${toTokenSearchable(file.relativePath)}`;

    const matchesAllTokens = queryTokens.every((token) => tokenHaystack.includes(token));
    const matchesRaw = rawPath.includes(normalizedQuery);
    if (!matchesAllTokens && !matchesRaw) continue;

    let score = 3;
    if (rawName === normalizedQuery || rawStem === normalizedQuery) {
      score = 0;
    } else if (rawName.startsWith(normalizedQuery) || rawStem.startsWith(normalizedQuery)) {
      score = 1;
    } else if (rawName.includes(normalizedQuery)) {
      score = 2;
    }

    scored.push({ file, score });
  }

  scored.sort((a, b) => {
    if (a.score !== b.score) return a.score - b.score;
    return a.file.relativePath.localeCompare(b.file.relativePath, undefined, {
      sensitivity: 'base',
    });
  });

  return scored.map((entry) => entry.file);
}

export function buildQuotationAssetPath(relativePath: string): string {
  const encodedSegments = relativePath
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment));
  return `quotation/${encodedSegments.join('/')}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1).replace(/\.0$/, '')} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isBrowserPreviewable(ext: string): boolean {
  return PREVIEWABLE_EXTENSIONS.has(ext.toLowerCase());
}
