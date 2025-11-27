package com.example.dto;

public class SearchResult {
    private String fileName;
    private String fullPath;  // NEW: Full file path
    private int lineNumber;
    private String content;
    private long timestamp;
    private String directorySource;  // NEW: Which directory this file came from

    // Constructors
    public SearchResult() {}

    public SearchResult(String fileName, String fullPath, String directorySource, int lineNumber, String content) {
        this.fileName = fileName;
        this.fullPath = fullPath;
        this.directorySource = directorySource;
        this.lineNumber = lineNumber;
        this.content = content;
        this.timestamp = System.currentTimeMillis();
    }

    // Getters and Setters
    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getFullPath() { return fullPath; }
    public void setFullPath(String fullPath) { this.fullPath = fullPath; }

    public String getDirectorySource() { return directorySource; }
    public void setDirectorySource(String directorySource) { this.directorySource = directorySource; }

    public int getLineNumber() { return lineNumber; }
    public void setLineNumber(int lineNumber) { this.lineNumber = lineNumber; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public long getTimestamp() { return timestamp; }
    public void setTimestamp(long timestamp) { this.timestamp = timestamp; }
}
