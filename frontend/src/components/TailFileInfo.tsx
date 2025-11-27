
interface FileInfo {
  name: string;
  path: string;
  size: number;
  linesReturned: number;
  linesRequested: number;
}

interface TailFileInfoProps {
  fileInfo: FileInfo;
  filteredLinesCount: number;
}

export function TailFileInfo({ fileInfo, filteredLinesCount }: TailFileInfoProps) {
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4 mb-4 shadow-lg">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div>
          <span className="text-gray-400">File:</span>
          <p className="text-white font-medium truncate">{fileInfo.name}</p>
        </div>

        <div>
          <span className="text-gray-400">Size:</span>
          <p className="text-white font-medium">
            {formatFileSize(fileInfo.size)}
          </p>
        </div>

        <div>
          <span className="text-gray-400">Lines Shown:</span>
          <p className="text-white font-medium">
            {fileInfo.linesReturned} / {fileInfo.linesRequested}
          </p>
        </div>

        <div>
          <span className="text-gray-400">Filtered:</span>
          <p className="text-white font-medium">
            {filteredLinesCount} lines
          </p>
        </div>
      </div>
    </div>
  );
}
