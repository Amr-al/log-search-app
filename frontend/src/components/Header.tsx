import React from 'react';

interface HeaderProps {
  connectionStatus: 'connected' | 'disconnected' | 'error';
}

const Header: React.FC<HeaderProps> = ({ connectionStatus }) => {
  return (
    <header className="relative">
      <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
         Log Search
      </h1>
      <p className="text-slate-400">Browse and search log files across your system</p>
      
      <div className={`absolute top-0 right-0 flex items-center gap-2 px-4 py-2 rounded-lg border ${
        connectionStatus === 'connected' 
          ? 'bg-green-900/20 border-green-700/50' 
          : 'bg-red-900/20 border-red-700/50'
      }`}>
        <div className={`w-2 h-2 rounded-full ${
          connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-red-500'
        }`} />
        <span className="text-sm">
          {connectionStatus === 'connected' ? 'Connected' : 'Connecting...'}
        </span>
      </div>
    </header>
  );
};

export default Header;