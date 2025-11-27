import React from 'react';
import { File, CheckCircle, Clock, FolderOpen, Loader } from 'lucide-react';
import type { Stats } from '../types/index';

interface StatsGridProps {
  stats: Stats;
  isSearching: boolean;
}

const StatsGrid: React.FC<StatsGridProps> = ({ stats, isSearching }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Selected Items */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400 mb-1">Selected</p>
            <p className="text-3xl font-bold text-purple-400">{stats.selectedCount}</p>
          </div>
          <FolderOpen className="text-purple-400" size={40} />
        </div>
      </div>

      {/* Files Searched */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400 mb-1">Files</p>
            <p className="text-3xl font-bold text-blue-400">{stats.filesSearched}</p>
          </div>
          <File className="text-blue-400" size={40} />
        </div>
      </div>

      {/* Matches Found */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400 mb-1">Matches</p>
            <p className="text-3xl font-bold text-green-400">{stats.matchesFound}</p>
          </div>
          <CheckCircle className="text-green-400" size={40} />
        </div>
      </div>

      {/* Time Elapsed */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400 mb-1">Time</p>
            <p className="text-3xl font-bold text-yellow-400">{stats.timeElapsed}s</p>
          </div>
          {isSearching ? (
            <Loader className="text-yellow-400 animate-spin" size={40} />
          ) : (
            <Clock className="text-yellow-400" size={40} />
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsGrid;