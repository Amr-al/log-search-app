import React, { useState, useEffect } from 'react';
import { FolderOpen, File, ChevronRight, Home, Check } from 'lucide-react';
import type { FileSystemItem, BrowseResponse } from '../types/index';

interface FileBrowserProps {
  onSelectPath: (path: string) => void;
  selectedPaths: string[];
}

const FileBrowser: React.FC<FileBrowserProps> = ({ onSelectPath, selectedPaths }) => {
  const [currentPath, setCurrentPath] = useState<string>('');
  const [items, setItems] = useState<FileSystemItem[]>([]);
  const [parentPath, setParentPath] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    loadDirectory(null);
  }, []);

  const loadDirectory = async (path: string | null) => {
    setLoading(true);
    try {
      const url = path 
        ? `http://localhost:8080/api/browse?path=${encodeURIComponent(path)}`
        : 'http://localhost:8080/api/browse';
      
      const response = await fetch(url);
      const data: BrowseResponse = await response.json();
      
      setCurrentPath(data.currentPath);
      setParentPath(data.parentPath);
      setItems(data.items);
    } catch (error) {
      console.error('Error loading directory:', error);
      alert('Error loading directory: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleItemClick = (item: FileSystemItem) => {
    if (item.type === 'directory') {
      loadDirectory(item.path);
    }
  };

  const handleSelectItem = (item: FileSystemItem, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectPath(item.path);
  };

  const isSelected = (path: string): boolean => selectedPaths.includes(path);

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold flex items-center gap-2">
            <FolderOpen size={20} className="text-blue-400" />
            File Browser
          </h3>
          <button
            onClick={() => loadDirectory(null)}
            className="p-1.5 hover:bg-slate-700 rounded transition-colors"
            title="Go to root"
          >
            <Home size={16} className="text-slate-400" />
          </button>
        </div>
        
        {/* Current Path */}
        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          <span className="truncate">{currentPath || '/'}</span>
        </div>
      </div>

      {/* Content */}
      <div className="max-h-[500px] overflow-y-auto">
        {loading ? (
          <div className="p-8 text-center text-slate-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
            Loading...
          </div>
        ) : (
          <>
            {/* Parent Directory */}
            {parentPath && (
              <div
                onClick={() => loadDirectory(parentPath)}
                className="flex items-center gap-3 p-3 hover:bg-slate-750 cursor-pointer border-b border-slate-700"
              >
                <ChevronRight size={16} className="text-slate-500 rotate-180" />
                <FolderOpen size={16} className="text-slate-400" />
                <span className="text-sm text-slate-300">..</span>
              </div>
            )}

            {/* Items */}
            {items?.map((item, index) => (
              <div
                key={index}
                onClick={() => handleItemClick(item)}
                className={`flex items-center gap-3 p-3 hover:bg-slate-750 transition-colors border-b border-slate-700 ${
                  item.type === 'directory' ? 'cursor-pointer' : ''
                } ${isSelected(item.path) ? 'bg-blue-900/20' : ''}`}
              >
                {item.type === 'directory' ? (
                  <FolderOpen size={16} className="text-blue-400 flex-shrink-0" />
                ) : (
                  <File size={16} className={`flex-shrink-0 ${
                    item.isLogFile ? 'text-green-400' : 'text-slate-400'
                  }`} />
                )}
                
                <span className="flex-1 text-sm text-slate-300 truncate">
                  {item.name}
                  {item.type === 'directory' && item.fileCount > 0 && (
                    <span className="ml-2 text-xs text-slate-500">
                      ({item.fileCount} items)
                    </span>
                  )}
                </span>

                {(item.isLogFile || item.type === 'directory') && (
                  <button
                    onClick={(e) => handleSelectItem(item, e)}
                    className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                      isSelected(item.path)
                        ? 'bg-green-600 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {isSelected(item.path) ? (
                      <Check size={14} />
                    ) : (
                      'Select'
                    )}
                  </button>
                )}
              </div>
            ))}

            {items?.length === 0 && !loading && (
              <div className="p-8 text-center text-slate-500">
                No items in this directory
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FileBrowser;