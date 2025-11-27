package com.example.dto;

public class SearchProgress {
    private int filesProcessed;
    private int totalFiles;
    private int matchesFound;
    private String currentFile;
    private boolean completed;

    public SearchProgress() {}

    public SearchProgress(int filesProcessed, int totalFiles, int matchesFound,
                          String currentFile, boolean completed) {
        this.filesProcessed = filesProcessed;
        this.totalFiles = totalFiles;
        this.matchesFound = matchesFound;
        this.currentFile = currentFile;
        this.completed = completed;
    }

    public int getFilesProcessed() { return filesProcessed; }
    public void setFilesProcessed(int filesProcessed) { this.filesProcessed = filesProcessed; }

    public int getTotalFiles() { return totalFiles; }
    public void setTotalFiles(int totalFiles) { this.totalFiles = totalFiles; }

    public int getMatchesFound() { return matchesFound; }
    public void setMatchesFound(int matchesFound) { this.matchesFound = matchesFound; }

    public String getCurrentFile() { return currentFile; }
    public void setCurrentFile(String currentFile) { this.currentFile = currentFile; }

    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
}