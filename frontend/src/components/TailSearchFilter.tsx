import { Search } from 'lucide-react';

interface TailSearchFilterProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
}

export function TailSearchFilter({ searchTerm, setSearchTerm }: TailSearchFilterProps) {
  return (
    <div className="bg-gray-800 rounded-lg p-4 mb-4 shadow-lg">
      <div className="flex items-center gap-2">
        <Search className="w-5 h-5 text-gray-400" />

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter lines..."
          className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
