import React, { useState, useRef } from 'react';
import { Upload, FolderUp, CheckCircle, AlertCircle, Loader } from 'lucide-react';

interface FileUploadProps {
  onUploadComplete: (paths: string[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onUploadComplete }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const directoryInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const logFiles = Array.from(files).filter(file => 
      file.name.toLowerCase().endsWith('.log')
    );

    if (logFiles.length === 0) {
      setUploadStatus({
        type: 'error',
        message: 'No .log files found. Please select log files.'
      });
      return;
    }

    setUploading(true);
    setUploadStatus({ type: null, message: '' });

    const formData = new FormData();
    logFiles.forEach(file => {
      formData.append('files', file);
    });

    try {
      const response = await fetch('http://localhost:8080/api/upload/files', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setUploadStatus({
          type: 'success',
          message: `Successfully uploaded ${data.count} log file(s)`
        });
        onUploadComplete(data.paths);
        
        setTimeout(() => {
          setUploadStatus({ type: null, message: '' });
        }, 3000);
      } else {
        throw new Error(data.message || 'Upload failed');
      }
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: 'Error uploading files: ' + (error as Error).message
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDirectoryUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const logFiles = Array.from(files).filter(file => 
      file.name.toLowerCase().endsWith('.log')
    );

    if (logFiles.length === 0) {
      setUploadStatus({
        type: 'error',
        message: 'No .log files found in the selected directory.'
      });
      return;
    }

    setUploading(true);
    setUploadStatus({ type: null, message: '' });

    const formData = new FormData();
    logFiles.forEach(file => {
      formData.append('files', file);
    });

    try {
      const response = await fetch('http://localhost:8080/api/upload/files', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setUploadStatus({
          type: 'success',
          message: `Successfully uploaded ${data.count} log file(s) from directory`
        });
        onUploadComplete(data.paths);
        
        setTimeout(() => {
          setUploadStatus({ type: null, message: '' });
        }, 3000);
      } else {
        throw new Error(data.message || 'Upload failed');
      }
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: 'Error uploading directory: ' + (error as Error).message
      });
    } finally {
      setUploading(false);
      if (directoryInputRef.current) directoryInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
      <h3 className="font-semibold mb-4 flex items-center gap-2">
        <Upload size={20} className="text-blue-400" />
        Upload Log Files or Directory
      </h3>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2">
            Select Multiple Log Files
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".log"
            multiple
            onChange={(e) => handleFileUpload(e.target.files)}
            disabled={uploading}
            className="hidden"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className={`flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
              uploading
                ? 'border-slate-600 bg-slate-900 cursor-not-allowed'
                : 'border-slate-600 hover:border-blue-500 hover:bg-slate-750'
            }`}
          >
            <Upload size={20} className="text-blue-400" />
            <span className="text-slate-300">
              {uploading ? 'Uploading...' : 'Select log files (.log)'}
            </span>
          </label>
          <p className="text-xs text-slate-500 mt-1">
            You can select multiple .log files at once (Ctrl/Cmd + Click)
          </p>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-700"></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-2 bg-slate-800 text-slate-500">OR</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2">
            Select Directory with Log Files
          </label>
          <input
            ref={directoryInputRef}
            type="file"
            // @ts-ignore
            webkitdirectory=""
            directory=""
            multiple
            onChange={handleDirectoryUpload}
            disabled={uploading}
            className="hidden"
            id="dir-upload"
          />
          <label
            htmlFor="dir-upload"
            className={`flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
              uploading
                ? 'border-slate-600 bg-slate-900 cursor-not-allowed'
                : 'border-slate-600 hover:border-purple-500 hover:bg-slate-750'
            }`}
          >
            <FolderUp size={20} className="text-purple-400" />
            <span className="text-slate-300">
              {uploading ? 'Uploading...' : 'Select directory'}
            </span>
          </label>
          <p className="text-xs text-slate-500 mt-1">
            All .log files in the directory will be uploaded automatically
          </p>
        </div>

        {uploadStatus.type && (
          <div className={`flex items-center gap-2 p-3 rounded-lg ${
            uploadStatus.type === 'success'
              ? 'bg-green-900/20 border border-green-700/50 text-green-400'
              : 'bg-red-900/20 border border-red-700/50 text-red-400'
          }`}>
            {uploadStatus.type === 'success' ? (
              <CheckCircle size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span className="text-sm">{uploadStatus.message}</span>
          </div>
        )}

        {uploading && (
          <div className="flex items-center justify-center gap-2 text-blue-400">
            <Loader size={20} className="animate-spin" />
            <span className="text-sm">Uploading log files...</span>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-700">
        <p className="text-xs text-slate-500 mb-2">
          <strong>How it works:</strong>
        </p>
        <ul className="text-xs text-slate-500 space-y-1">
          <li>• Choose multiple files: Select several .log files at once</li>
          <li>• Choose directory: All .log files in that directory are uploaded</li>
        </ul>
      </div>
    </div>
  );
};

export default FileUpload;