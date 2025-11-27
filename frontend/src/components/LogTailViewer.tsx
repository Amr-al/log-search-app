import { FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { TailInputPanel } from "./TailInputPanel";
import { TailErrorMessage } from "./TailErrorMessage";
import { TailFileInfo } from "./TailFileInfo";
import { TailSearchFilter } from "./TailSearchFilter";
import { TailLogContent } from "./TailLogContent";
import { TailEmptyState } from "./TailEmptyState";
interface FileInfo {
  name: string;
  path: string;
  size: number;
  linesReturned: number;
  linesRequested: number;
}
export default function LogTailViewer() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [numLines, setNumLines] = useState<number>(1000);
  const [lines, setLines] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [autoRefresh, setAutoRefresh] = useState<boolean>(false);
  const [refreshInterval, setRefreshInterval] = useState<number>(5);

  const fetchTail = async () => {
    if (!selectedFile) {
      setError("Please select a file");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("lines", numLines.toString());

      const response = await fetch("http://localhost:8080/api/tail", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      const data = await response.json();

      setLines(data.lines || []);
      setFileInfo({
        name: data.fileName,
        path: data.filePath,
        size: data.fileSize,
        linesReturned: data.linesReturned,
        linesRequested: data.linesRequested,
      });
    } catch (err: any) {
      setError(err.message);
      setLines([]);
      setFileInfo(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let intervalId: NodeJS.Timeout | undefined;

    if (autoRefresh && selectedFile) {
      intervalId = setInterval(() => {
        fetchTail();
      }, refreshInterval * 1000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [autoRefresh, selectedFile, refreshInterval, numLines]);

 

  const filteredLines = searchTerm
    ? lines.filter((line) =>
        line.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : lines;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
            <FileText className="w-8 h-8" />
            Log Tail Viewer
          </h1>
          <p className="text-gray-400">
            Upload a log file and view the last N lines (like tail command)
          </p>
        </div>

        <TailInputPanel
          selectedFile={selectedFile}
          setSelectedFile={setSelectedFile}
          numLines={numLines}
          setNumLines={setNumLines}
          refreshInterval={refreshInterval}
          setRefreshInterval={setRefreshInterval}
          autoRefresh={autoRefresh}
          setAutoRefresh={setAutoRefresh}
          loading={loading}
          fileInfo={fileInfo}
          onSubmit={fetchTail}
        />

        {error && <TailErrorMessage error={error} />}

        {fileInfo && (
          <TailFileInfo
            fileInfo={fileInfo}
            filteredLinesCount={filteredLines.length}
          />
        )}

        {lines.length > 0 && (
          <TailSearchFilter
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />
        )}

        {filteredLines.length > 0 && (
          <TailLogContent lines={lines} filteredLines={filteredLines} />
        )}

        {!loading && lines.length === 0 && !error && <TailEmptyState />}
      </div>
    </div>
  );
}