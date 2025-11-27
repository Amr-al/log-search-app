interface TailLogContentProps {
  lines: string[];
  filteredLines: string[];
}

export function TailLogContent({ lines, filteredLines }: TailLogContentProps) {
  return (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
      <div className="bg-gray-700 px-4 py-2 border-b border-gray-600">
        <h2 className="text-sm font-medium text-gray-300">
          Log Content ({filteredLines.length} lines)
        </h2>
      </div>

      <div className="overflow-auto max-h-[600px] font-mono text-sm">
        {filteredLines.map((line, index) => {
          const actualLineNumber = lines.indexOf(line) + 1;

          return (
            <div
              key={index}
              className="px-4 py-1 hover:bg-gray-700/50 border-b border-gray-700/50 flex"
            >
              <span
                className="text-gray-500 select-none mr-4 text-right"
                style={{ minWidth: "60px" }}
              >
                {actualLineNumber}
              </span>

              <span className="text-gray-200 whitespace-pre-wrap break-all flex-1">
                {line || " "}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
