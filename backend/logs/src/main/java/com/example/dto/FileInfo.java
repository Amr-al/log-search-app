package com.example.dto;

public class FileInfo {
    private String fileName;
    private String fullPath;
    private String directory;
    private long size;

    public FileInfo() {}

    public FileInfo(String fileName, String fullPath, String directory, long size) {
        this.fileName = fileName;
        this.fullPath = fullPath;
        this.directory = directory;
        this.size = size;
    }

    // Getters and Setters
    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getFullPath() { return fullPath; }
    public void setFullPath(String fullPath) { this.fullPath = fullPath; }

    public String getDirectory() { return directory; }
    public void setDirectory(String directory) { this.directory = directory; }

    public long getSize() { return size; }
    public void setSize(long size) { this.size = size; }
}