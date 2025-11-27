export interface SearchResult {
  fileName: string;
  fullPath: string;
  source: string;
  lineNumber: number;
  content: string;
  timestamp: number;
}

export interface SearchProgress {
  filesProcessed: number;
  totalFiles: number;
  matchesFound: number;
  currentFile: string;
  completed: boolean;
}

export interface Stats {
  filesSearched: number;
  matchesFound: number;
  timeElapsed: number;
  selectedCount: number;
}

export interface FileSystemItem {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size: number;
  lastModified: number;
  isLogFile: boolean;
  fileCount: number;
}

export interface BrowseResponse {
  currentPath: string;
  parentPath: string | null;
  items: FileSystemItem[];
}
