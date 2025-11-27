package com.example.controller;

import com.example.dto.SearchFileRequest;
import com.example.dto.SearchRequest;
import com.example.dto.FileInfo;
import com.example.service.LogSearchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/search")
@CrossOrigin(origins = "http://localhost:5173")
public class LogSearchController {

    @Autowired
    private LogSearchService searchService;


    @PostMapping
    public ResponseEntity<?> search(@RequestBody SearchRequest request) {
        try {
            if (request.getQuery() == null || request.getQuery().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Query cannot be empty");
            }

            if (request.getPaths() == null || request.getPaths().isEmpty()) {
                return ResponseEntity.badRequest().body("At least one path is required");
            }

            System.out.println("The reversed order " + request.isReverseOrder());

            searchService.searchLogs(
                    request.getQuery(),
                    request.getPaths(),
                    request.isUseRegex(),
                    request.isReverseOrder()
            );

            return ResponseEntity.ok().body("Search started");

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Error: " + e.getMessage());
        }
    }


    @PostMapping("/file")
    public ResponseEntity<?> searchFile(@RequestBody SearchFileRequest request) {
        try {
            if (request.getQuery() == null || request.getQuery().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Query cannot be empty");
            }

            if (request.getPath() == null || request.getPath().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("File path cannot be empty");
            }

            searchService.searchInFile(
                    request.getPath(),
                    request.getQuery(),
                    request.isUseRegex()
            );

            return ResponseEntity.ok().body("Search started");

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Service is running");
    }
}