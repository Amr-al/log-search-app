import React, { useState, useEffect } from 'react';
import { File, Trash2, RefreshCw } from 'lucide-react';

interface UploadedFilesProps {
  onSelectPath: (path: string) => void;
  selectedPaths: string[];
}

const UploadedFiles: React.FC<UploadedFilesProps> = ({ onSelectPath, selectedPaths }) => {
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUploadedFiles();
  }, []);

  const loadUploadedFiles = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/upload/list');
      const files = await response.json();
      setUploadedFiles(files);
    } catch (error) {
      console.error('Error loading uploaded files:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAll = async () => {
    if (!confirm('Are you sure you want to delete all uploaded files?')) return;

    try {
      await fetch('http://localhost:8080/api/upload/clear', {
        method: 'DELETE'
      });
      setUploadedFiles([]);
    } catch (error) {
      console.error('Error clearing uploads:', error);
      alert('Error clearing uploads');
    }
  };

  const getFileName = (path: string) => {
    return path.split('/').pop() || path;
  };

  const isSelected = (path: string) => selectedPaths.includes(path);

  if (uploadedFiles.length === 0 && !loading) {
    return null;
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
      <div className="p-4 border-b border-slate-700 flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <File size={16} className="text-green-400" />
          Uploaded Files ({uploadedFiles.length})
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={loadUploadedFiles}
            className="p-1.5 hover:bg-slate-700 rounded transition-colors"
            title="Refresh"
          >
            <RefreshCw size={16} className="text-slate-400" />
          </button>
          {uploadedFiles.length > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1 px-3 py-1.5 text-xs bg-red-900/20 hover:bg-red-900/30 text-red-400 rounded transition-colors"
            >
              <Trash2 size={14} />
              Clear All
            </button>
          )}
        </div>
      </div>

      <div className="max-h-[300px] overflow-y-auto">
        {loading ? (
          <div className="p-8 text-center text-slate-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
            Loading...
          </div>
        ) : (
          uploadedFiles.map((path, index) => (
            <div
              key={index}
              className={`flex items-center gap-3 p-3 hover:bg-slate-750 transition-colors border-b border-slate-700 ${
                isSelected(path) ? 'bg-blue-900/20' : ''
              }`}
            >
              <File size={16} className="text-green-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm text-slate-300 font-medium truncate">
                  {getFileName(path)}
                </div>
                <div className="text-xs text-slate-500 font-mono truncate">
                  {path}
                </div>
              </div>
              <button
                onClick={() => onSelectPath(path)}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                  isSelected(path)
                    ? 'bg-green-600 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isSelected(path) ? 'Selected' : 'Select'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UploadedFiles;