import { FileText, RefreshCw, Upload } from "lucide-react";

interface TailInputPanelProps {
  selectedFile: File | null;
  setSelectedFile: (value: File | null) => void;
  numLines: number;
  setNumLines: (value: number) => void;
  refreshInterval: number;
  setRefreshInterval: (value: number) => void;
  autoRefresh: boolean;
  setAutoRefresh: (value: boolean) => void;
  loading: boolean;
  fileInfo: {
    name: string;
    path: string;
    size: number;
    linesReturned: number;
    linesRequested: number;
  } | null;
  onSubmit: () => void;
}

export function TailInputPanel({
  selectedFile,
  setSelectedFile,
  numLines,
  setNumLines,
  refreshInterval,
  setRefreshInterval,
  autoRefresh,
  setAutoRefresh,
  loading,
  onSubmit,
}: TailInputPanelProps) {
  const handleFileChange = (e : any) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };
  return (
    <div className="bg-gray-800 rounded-lg p-6 mb-6 shadow-lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* File Upload */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Select Log File
          </label>
          <div className="flex items-center gap-3">
            <label className="flex-1 flex items-center gap-2 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white cursor-pointer hover:bg-gray-600 transition-colors">
              <Upload className="w-5 h-5" />
              <span className="truncate">
                {selectedFile ? selectedFile.name : "Choose a file..."}
              </span>
              <input
                type="file"
                onChange={handleFileChange}
                accept=".log,.txt"
                className="hidden"
              />
            </label>

            {selectedFile && (
              <span className="text-gray-400 text-sm">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Supported: .log, .txt (max 500MB)
          </p>
        </div>

        {/* Number of Lines */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Number of Lines
          </label>
          <input
            type="number"
            value={numLines}
            onChange={(e) =>
              setNumLines(
                Math.max(1, Math.min(10000, parseInt(e.target.value) || 100))
              )
            }
            min={1}
            max={10000}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-400 mt-1">Max: 10,000 lines</p>
        </div>

        {/* Refresh Interval */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Auto-Refresh Interval (seconds)
          </label>
          <input
            type="number"
            value={refreshInterval}
            onChange={(e) =>
              setRefreshInterval(Math.max(1, parseInt(e.target.value) || 5))
            }
            min={1}
            disabled={!autoRefresh}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        {/* Load Tail */}
        <button
          onClick={onSubmit}
          disabled={loading || !selectedFile}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Loading...
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" />
              Load Tail
            </>
          )}
        </button>

        {/* Auto Refresh */}
        <button
          onClick={() => setAutoRefresh(!autoRefresh)}
          disabled={!selectedFile}
          className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
            autoRefresh
              ? "bg-green-600 hover:bg-green-700 text-white"
              : "bg-gray-700 hover:bg-gray-600 text-gray-300"
          }`}
        >
          <RefreshCw
            className={`w-4 h-4 ${autoRefresh ? "animate-spin" : ""}`}
          />
          {autoRefresh ? "Auto-Refresh ON" : "Auto-Refresh OFF"}
        </button>

       
      </div>
    </div>
  );
}
