package com.example.controller;

import com.example.dto.TailResponse;
import com.example.service.TailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/tail")
@CrossOrigin(origins = "http://localhost:5173")
public class TailController {

    @Autowired
    private TailService tailService;

    @PostMapping
    public ResponseEntity<?> getTail(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "lines", defaultValue = "100") int lines) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("File cannot be empty");
            }

            if (lines < 1) {
                return ResponseEntity.badRequest().body("Lines must be at least 1");
            }
            if (lines > 10000) {
                return ResponseEntity.badRequest().body("Lines cannot exceed 10,000");
            }

            TailResponse response = tailService.getTailFromUpload(file, lines);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Error: " + e.getMessage());
        }
    }
}