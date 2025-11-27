interface SearchOptionsProps {
  useRegex: boolean;
  setUseRegex: (value: boolean) => void;
  isSearching: boolean;
}

const SearchOptions: React.FC<SearchOptionsProps> = ({ 
  useRegex, 
  setUseRegex, 
  isSearching 
}) => {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={useRegex}
            onChange={(e) => setUseRegex(e.target.checked)}
            disabled={isSearching}
            className="w-5 h-5 text-blue-600 bg-slate-900 border-slate-700 rounded focus:ring-blue-500 focus:ring-2"
          />
          <span className="text-slate-300">Use Regular Expression</span>
        </label>

        
      </div>
    </div>
  );
};

export default SearchOptions;