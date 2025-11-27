package com.example.dto;

import java.util.List;

public class SearchRequest {
    private String query;
    private List<String> paths;  // Can be directories OR files
    private boolean useRegex;
    private boolean reverseOrder;  // NEW: Search from newest to oldest

    public SearchRequest() {}

    public SearchRequest(String query, List<String> paths, boolean useRegex, boolean reverseOrder) {
        this.query = query;
        this.paths = paths;
        this.useRegex = useRegex;
        this.reverseOrder = reverseOrder;
    }

    public String getQuery() { return query; }
    public void setQuery(String query) { this.query = query; }

    public List<String> getPaths() { return paths; }
    public void setPaths(List<String> paths) { this.paths = paths; }

    public boolean isUseRegex() { return useRegex; }
    public void setUseRegex(boolean useRegex) { this.useRegex = useRegex; }

    public boolean isReverseOrder() { return reverseOrder; }
    public void setReverseOrder(boolean reverseOrder) { this.reverseOrder = reverseOrder; }
}
