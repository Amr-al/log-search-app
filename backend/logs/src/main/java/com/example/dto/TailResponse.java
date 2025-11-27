package com.example.dto;

import java.util.List;

public class TailResponse {
    private String fileName;
    private String filePath;
    private long fileSize;
    private int linesReturned;
    private int linesRequested;
    private List<String> lines;

    public TailResponse(String fileName, String filePath, long fileSize,
                        int linesReturned, int linesRequested, List<String> lines) {
        this.fileName = fileName;
        this.filePath = filePath;
        this.fileSize = fileSize;
        this.linesReturned = linesReturned;
        this.linesRequested = linesRequested;
        this.lines = lines;
    }

    public String getFileName() { return fileName; }
    public String getFilePath() { return filePath; }
    public long getFileSize() { return fileSize; }
    public int getLinesReturned() { return linesReturned; }
    public int getLinesRequested() { return linesRequested; }
    public List<String> getLines() { return lines; }
}