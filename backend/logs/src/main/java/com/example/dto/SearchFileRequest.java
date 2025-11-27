package com.example.dto;
public class SearchFileRequest {
    private String path;
    private String query;
    private boolean useRegex;

    // Constructors
    public SearchFileRequest() {}

    public SearchFileRequest(String path, String query, boolean useRegex) {
        this.path = path;
        this.query = query;
        this.useRegex = useRegex;
    }

    // Getters and Setters
    public String getPath() { return path; }
    public void setPath(String path) { this.path = path; }

    public String getQuery() { return query; }
    public void setQuery(String query) { this.query = query; }

    public boolean isUseRegex() { return useRegex; }
    public void setUseRegex(boolean useRegex) { this.useRegex = useRegex; }
}