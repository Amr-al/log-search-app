import React, { useState, useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

import Header from '../components/Header';
import FileUpload from '../components/FileUpload';
import UploadedFiles from '../components/UploadedFiles';
import SelectedItems from '../components/SelectedItems';
import SearchBar from '../components/SearchBar';
import SearchOptions from '../components/SearchOptions';
import StatsGrid from '../components/StatsGrid';
import ProgressBar from '../components/ProgressBar';
import SearchResults from '../components/SearchResults';

import { SearchResult, SearchProgress, Stats } from '../types';

type ConnectionStatus = 'connected' | 'disconnected' | 'error';

const LogSearchPage: React.FC = () => {
  const [selectedPaths, setSelectedPaths] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [useRegex, setUseRegex] = useState<boolean>(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ current: number; total: number }>({ current: 0, total: 0 });
  const [stats, setStats] = useState<Stats>({ 
    filesSearched: 0, 
    matchesFound: 0, 
    timeElapsed: 0, 
    selectedCount: 0 
  });
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  
  const stompClient = useRef<Client | null>(null);
  const searchStartTime = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    connectWebSocket();
    return () => {
      if (stompClient.current) {
        stompClient.current.deactivate();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const connectWebSocket = () => {
    const client = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws-search'),
      debug: (str) => {
        console.log(str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('WebSocket Connected');
        setConnectionStatus('connected');

        client.subscribe('/topic/progress', (message) => {
          const progressData: SearchProgress = JSON.parse(message.body);
          handleProgressUpdate(progressData);
        });

        client.subscribe('/topic/results', (message) => {
          const result: SearchResult = JSON.parse(message.body);
          handleNewResult(result);
        });
      },
      onStompError: (frame) => {
        console.error('STOMP Error:', frame);
        setConnectionStatus('error');
      },
    });

    client.activate();
    stompClient.current = client;
  };

  const handleProgressUpdate = (progressData: SearchProgress) => {
    setProgress({
      current: progressData.filesProcessed,
      total: progressData.totalFiles
    });

    setStats(prev => ({
      ...prev,
      filesSearched: progressData.filesProcessed,
      matchesFound: progressData.matchesFound
    }));

    if (progressData.completed) {
      setIsSearching(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const handleNewResult = (result: SearchResult) => {
    setResults(prev => [...prev, result]);
  };

  const handleAddPath = (path: string) => {
    if (!selectedPaths.includes(path)) {
      const newPaths = [...selectedPaths, path];
      setSelectedPaths(newPaths);
      setStats(prev => ({ ...prev, selectedCount: newPaths.length }));
    }
  };

  const handleRemovePath = (path: string) => {
    const newPaths = selectedPaths.filter(p => p !== path);
    setSelectedPaths(newPaths);
    setStats(prev => ({ ...prev, selectedCount: newPaths.length }));
  };

  const handleClearAll = () => {
    setSelectedPaths([]);
    setStats(prev => ({ ...prev, selectedCount: 0 }));
  };

  const handleUploadComplete = (paths: string[]) => {
    const newPaths = [...selectedPaths, ...paths.filter(p => !selectedPaths.includes(p))];
    setSelectedPaths(newPaths);
    setStats(prev => ({ ...prev, selectedCount: newPaths.length }));
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      alert('Please enter a search query');
      return;
    }

    if (selectedPaths.length === 0) {
      alert('Please select at least one file or directory');
      return;
    }

    if (connectionStatus !== 'connected') {
      alert('WebSocket not connected. Please wait...');
      return;
    }

    setResults([]);
    setIsSearching(true);
    setProgress({ current: 0, total: 0 });
    setStats(prev => ({ 
      ...prev,
      filesSearched: 0, 
      matchesFound: 0, 
      timeElapsed: 0
    }));
    searchStartTime.current = Date.now();

    timerRef.current = setInterval(() => {
      setStats(prev => ({
        ...prev,
        timeElapsed: Math.floor((Date.now() - (searchStartTime.current || 0)) / 1000)
      }));
    }, 100);

    try {
      const response = await fetch('http://localhost:8080/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchQuery,
          paths: selectedPaths,
          useRegex: useRegex,
          reverseOrder: true
        })
      });

      if (!response.ok) throw new Error('Search request failed');
      console.log('Search initiated');
    } catch (error) {
      console.error('Error starting search:', error);
      setIsSearching(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      alert('Error starting search: ' + (error as Error).message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header connectionStatus={connectionStatus} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <FileUpload onUploadComplete={handleUploadComplete} />
            <UploadedFiles 
              onSelectPath={handleAddPath}
              selectedPaths={selectedPaths}
            />
            <SelectedItems
              selectedPaths={selectedPaths}
              onRemove={handleRemovePath}
              onClearAll={handleClearAll}
            />
          </div>

          <div className="lg:col-span-2 space-y-6">
            <SearchBar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onSearch={handleSearch}
              isSearching={isSearching}
              disabled={selectedPaths.length === 0 || connectionStatus !== 'connected'}
            />

            <SearchOptions
              useRegex={useRegex}
              setUseRegex={setUseRegex}
              isSearching={isSearching}
            />

            <StatsGrid stats={stats} isSearching={isSearching} />

            {isSearching && progress.total > 0 && (
              <ProgressBar progress={progress} />
            )}

            <SearchResults results={results} isSearching={isSearching} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogSearchPage;