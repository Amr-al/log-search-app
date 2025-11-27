import React, { useState, useEffect } from 'react';
import { Search, File, Copy, Check, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { SearchResult } from '../types';

interface SearchResultsProps {
  results: SearchResult[];
  isSearching: boolean;
}

const SearchResults: React.FC<SearchResultsProps> = ({ results, isSearching }) => {
  const [copiedPath, setCopiedPath] = useState<number | null>(null);
  const [expandedResults, setExpandedResults] = useState<Set<number>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50);

  // Reset to page 1 when results change
  useEffect(() => {
    setCurrentPage(1);
  }, [results.length]);

  const totalPages = Math.ceil(results.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentResults = results.slice(startIndex, endIndex);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedPath(index);
      setTimeout(() => setCopiedPath(null), 2000);
    });
  };

  const toggleExpand = (index: number) => {
    const newExpanded = new Set(expandedResults);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedResults(newExpanded);
  };

  const getShortPath = (path: string): string => {
    const parts = path.split('/');
    if (parts.length <= 3) return path;
    return `.../${parts.slice(-2).join('/')}`;
  };

  const getLogLevel = (content: string): string | null => {
    const match = content.match(/\[(ERROR|WARN|INFO|DEBUG)\]/);
    return match ? match[1] : null;
  };

  const getLogLevelColors = (level: string): string => {
    const colors: Record<string, string> = {
      ERROR: 'bg-red-900/20 border-red-700/50 text-red-400',
      WARN: 'bg-yellow-900/20 border-yellow-700/50 text-yellow-400',
      INFO: 'bg-blue-900/20 border-blue-700/50 text-blue-400',
      DEBUG: 'bg-purple-900/20 border-purple-700/50 text-purple-400'
    };
    return colors[level] || '';
  };

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pageNumbers = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    return (
      <div className="flex items-center justify-between px-6 py-4 border-t border-slate-700">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span>
            Showing {startIndex + 1}-{Math.min(endIndex, results.length)} of {results.length} results
          </span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="ml-4 px-2 py-1 bg-slate-700 border border-slate-600 rounded text-slate-300 text-sm"
          >
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
            <option value={100}>100 per page</option>
            <option value={200}>200 per page</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 rounded hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={20} />
          </button>

          {startPage > 1 && (
            <>
              <button
                onClick={() => goToPage(1)}
                className="px-3 py-1 rounded hover:bg-slate-700 transition-colors"
              >
                1
              </button>
              {startPage > 2 && <span className="text-slate-600">...</span>}
            </>
          )}

          {pageNumbers.map(page => (
            <button
              key={page}
              onClick={() => goToPage(page)}
              className={`px-3 py-1 rounded transition-colors ${
                page === currentPage
                  ? 'bg-blue-600 text-white'
                  : 'hover:bg-slate-700'
              }`}
            >
              {page}
            </button>
          ))}

          {endPage < totalPages && (
            <>
              {endPage < totalPages - 1 && <span className="text-slate-600">...</span>}
              <button
                onClick={() => goToPage(totalPages)}
                className="px-3 py-1 rounded hover:bg-slate-700 transition-colors"
              >
                {totalPages}
              </button>
            </>
          )}

          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2 rounded hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
      <div className="p-6 border-b border-slate-700">
        <h2 className="text-2xl font-semibold mb-2">Search Results</h2>
        <p className="text-sm text-slate-400">
          {results.length === 0 && !isSearching && 'Select files and enter a search query'}
          {results.length === 0 && isSearching && 'Searching...'}
          {results.length > 0 && (
            <>
              Found <strong>{results.length}</strong> match{results.length === 1 ? '' : 'es'}
              {results.length > itemsPerPage && (
                <span className="ml-2 text-blue-400">
                  (Page {currentPage} of {totalPages})
                </span>
              )}
            </>
          )}
        </p>
      </div>

      <div className="max-h-[600px] overflow-y-auto">
        {currentResults.length > 0 ? (
          currentResults.map((result, index) => {
            const globalIndex = startIndex + index;
            const isExpanded = expandedResults.has(globalIndex);
            const logLevel = getLogLevel(result.content);
            
            return (
              <div
                key={globalIndex}
                className="p-6 border-b border-slate-700 hover:bg-slate-750 transition-colors"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <File size={16} className="text-blue-400 flex-shrink-0" />
                      <span className="font-mono text-sm text-blue-400 font-medium">
                        {result.fileName}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400 text-sm">Line {result.lineNumber}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-7">
                      <button
                        onClick={() => toggleExpand(globalIndex)}
                        className="text-xs text-slate-500 hover:text-slate-400 font-mono flex items-center gap-1"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp size={14} />
                            {result.fullPath}
                          </>
                        ) : (
                          <>
                            <ChevronDown size={14} />
                            {getShortPath(result.fullPath)}
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => copyToClipboard(result.fullPath, globalIndex)}
                        className="p-1 hover:bg-slate-700 rounded transition-colors"
                        title="Copy full path"
                      >
                        {copiedPath === globalIndex ? (
                          <Check size={14} className="text-green-400" />
                        ) : (
                          <Copy size={14} className="text-slate-500" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <pre className="text-sm bg-slate-900 p-4 rounded-lg overflow-x-auto text-slate-300 font-mono border border-slate-700">
{result.content}
                  </pre>
                  
                  {logLevel && (
                    <span className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-medium border ${getLogLevelColors(logLevel)}`}>
                      {logLevel}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-16 text-center">
            <Search size={64} className="mx-auto mb-4 text-slate-600 opacity-50" />
            <p className="text-slate-500 text-lg">
              {isSearching ? 'Searching...' : 'Search results will appear here'}
            </p>
          </div>
        )}
      </div>

      {renderPagination()}
    </div>
  );
};

export default SearchResults;