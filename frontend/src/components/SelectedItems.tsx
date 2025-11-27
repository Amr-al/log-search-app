import React from 'react';
import { X, File, FolderOpen, Trash2 } from 'lucide-react';

interface SelectedItemsProps {
  selectedPaths: string[];
  onRemove: (path: string) => void;
  onClearAll: () => void;
}

const SelectedItems: React.FC<SelectedItemsProps> = ({ selectedPaths, onRemove, onClearAll }) => {
  const getItemIcon = (path: string) => {
    return path.endsWith('.log') ? File : FolderOpen;
  };

  const getItemName = (path: string): string => {
    return path.split('/').pop() || path;
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
      <div className="p-4 border-b border-slate-700 flex items-center justify-between">
        <h3 className="font-semibold">
          Selected Items ({selectedPaths.length})
        </h3>
        {selectedPaths.length > 0 && (
          <button
            onClick={onClearAll}
            className="flex items-center gap-1 px-3 py-1.5 text-xs bg-red-900/20 hover:bg-red-900/30 text-red-400 rounded transition-colors"
          >
            <Trash2 size={14} />
            Clear All
          </button>
        )}
      </div>

      <div className="max-h-[300px] overflow-y-auto">
        {selectedPaths.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No files or directories selected
          </div>
        ) : (
          selectedPaths.map((path, index) => {
            const Icon = getItemIcon(path);
            return (
              <div
                key={index}
                className="flex items-center gap-3 p-3 hover:bg-slate-750 transition-colors border-b border-slate-700 group"
              >
                <Icon size={16} className="text-blue-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-slate-300 font-medium truncate">
                    {getItemName(path)}
                  </div>
                  <div className="text-xs text-slate-500 font-mono truncate">
                    {path}
                  </div>
                </div>
                <button
                  onClick={() => onRemove(path)}
                  className="p-1.5 hover:bg-red-900/20 rounded transition-colors opacity-0 group-hover:opacity-100"
                >
                  <X size={16} className="text-red-400" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default SelectedItems;