import { useMemo, useState, type FormEvent } from 'react';
import { Download, ExternalLink, FileText, FolderOpen, Search, X } from 'lucide-react';
import quotationFiles from 'virtual:quotation-files';
import {
  buildQuotationAssetPath,
  formatFileSize,
  isBrowserPreviewable,
  searchQuotationFiles,
  type QuotationFilterType,
} from '../utils/quotationFiles';
import { sitePath } from '../utils/sitePath';

const FILTER_OPTIONS: ReadonlyArray<{ id: QuotationFilterType; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'pdf', label: 'PDF' },
  { id: 'pptx', label: 'PPTX' },
  { id: 'docx', label: 'DOCX' },
  { id: 'other', label: 'Other' },
];

function getBadgeStyle(ext: string): string {
  switch (ext.toLowerCase()) {
    case 'pdf':
      return 'bg-red-500/15 text-red-300 border-red-400/30';
    case 'pptx':
      return 'bg-amber-500/15 text-amber-300 border-amber-400/30';
    case 'docx':
      return 'bg-sky-500/15 text-sky-300 border-sky-400/30';
    default:
      return 'bg-white/10 text-white/75 border-white/20';
  }
}

export default function QuotationSearchPanel() {
  const [query, setQuery] = useState('');
  const [extFilter, setExtFilter] = useState<QuotationFilterType>('all');
  const [showResults, setShowResults] = useState(false);

  const results = useMemo(() => {
    if (!showResults) return [];
    return searchQuotationFiles(quotationFiles, query, extFilter);
  }, [showResults, query, extFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setShowResults(true);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (value.trim().length > 0) {
      setShowResults(true);
    } else if (extFilter === 'all') {
      setShowResults(false);
    }
  };

  const handleFilterClick = (filterId: QuotationFilterType) => {
    setExtFilter(filterId);
    if (filterId !== 'all' || query.trim().length > 0) {
      setShowResults(true);
    }
  };

  const handleReset = () => {
    setQuery('');
    setExtFilter('all');
    setShowResults(false);
  };

  return (
    <section
      aria-label="Quotation Archive Search"
      className="rounded-3xl border border-brand-gold/25 bg-white/[0.03] p-6 sm:p-8 backdrop-blur-2xl shadow-2xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-brand-gold font-bold flex items-center gap-2">
            <FolderOpen className="h-3.5 w-3.5" />
            Quotation Archive
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-white mt-1">
            Search Saved Quotations
          </h2>
          <p className="text-xs sm:text-sm text-white/60 mt-1">
            Search files inside <code className="text-brand-gold/90">/public/quotation</code> by client name, lift type (MRL, MR, Hydraulic), or filename.
          </p>
        </div>

        <div className="rounded-2xl bg-black/40 border border-white/10 px-4 py-2.5 text-center sm:text-right shrink-0">
          <p className="text-[0.65rem] uppercase tracking-wider text-white/50">Indexed Files</p>
          <p className="text-lg font-mono font-bold text-brand-gold">{quotationFiles.length}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-gold" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search client or quotation name (e.g. Manjula, Aaysun, Ravi, MRL)..."
            aria-label="Search quotation files by name"
            className="w-full rounded-2xl bg-black/40 border border-white/15 pl-11 pr-10 py-3.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-brand-gold focus:ring-1 focus:ring-brand-gold"
          />
          {query && (
            <button
              type="button"
              onClick={handleReset}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/50 hover:bg-white/10 hover:text-white transition"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ECC876] via-[#C4A664] to-[#A3823A] px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-[#0a0a0b] shadow-gold transition hover:scale-[1.02] active:scale-98 shrink-0"
        >
          <Search className="h-4 w-4" />
          <span>Search</span>
        </button>
      </form>

      {/* Filter Pills + Quick Browse */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_OPTIONS.map((option) => {
            const isActive = extFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleFilterClick(option.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition border ${
                  isActive
                    ? 'border-brand-gold bg-brand-gold/20 text-brand-gold'
                    : 'border-white/10 bg-white/5 text-white/65 hover:border-brand-gold/40 hover:text-white'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {showResults && (
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-white/60 hover:text-brand-gold transition underline underline-offset-4"
          >
            Hide results
          </button>
        )}
      </div>

      {/* Search Results */}
      {showResults && (
        <div className="mt-5 pt-5 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs text-white/60">
            <span>
              {results.length === 0
                ? 'No matching quotation files found'
                : `Found ${results.length} ${results.length === 1 ? 'file' : 'files'}${
                    query.trim() ? ` for "${query.trim()}"` : ''
                  }`}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-black/30 p-6 text-center text-sm text-white/60">
              No quotation files matched your search. Try a shorter client name or switch the file type filter to <span className="text-brand-gold">All</span>.
            </div>
          ) : (
            <ul className="max-h-96 overflow-y-auto space-y-2.5 pr-1">
              {results.map((file) => {
                const fileUrl = sitePath(buildQuotationAssetPath(file.relativePath));
                const canPreview = isBrowserPreviewable(file.ext);

                return (
                  <li
                    key={file.relativePath}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 px-4 py-3 hover:border-brand-gold/40 transition"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <span
                        className={`inline-flex items-center justify-center rounded-lg border px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wider shrink-0 ${getBadgeStyle(
                          file.ext
                        )}`}
                      >
                        {file.ext || 'FILE'}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate flex items-center gap-1.5" title={file.relativePath}>
                          <FileText className="h-3.5 w-3.5 text-brand-gold/80 shrink-0" />
                          <span className="truncate">{file.name}</span>
                        </p>
                        <p className="text-[0.7rem] text-white/45 mt-0.5">
                          {formatFileSize(file.size)}
                          {file.relativePath !== file.name ? ` • ${file.relativePath}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {canPreview && (
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:border-brand-gold hover:text-brand-gold transition"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>View</span>
                        </a>
                      )}
                      <a
                        href={fileUrl}
                        download={file.name}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-brand-gold/30 bg-brand-gold/15 px-3 py-1.5 text-xs font-semibold text-brand-gold hover:bg-brand-gold hover:text-black transition"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
