import { FileText } from 'lucide-react';

export function TailEmptyState() {
  return (
    <div className="bg-gray-800 rounded-lg p-12 text-center">
      <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
      <h3 className="text-xl font-medium text-gray-400 mb-2">No Data</h3>
      <p className="text-gray-500">Enter a file path and click "Load Tail" to view log content</p>
    </div>
  );
}