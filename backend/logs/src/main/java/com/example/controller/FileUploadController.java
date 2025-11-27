package com.example.controller;

import com.example.service.FileUploadService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/upload")
@CrossOrigin(origins = "http://localhost:5173")
public class FileUploadController {

    @Autowired
    private FileUploadService fileUploadService;

    @PostMapping("/files")
    public ResponseEntity<?> uploadFiles(@RequestParam("files") MultipartFile[] files) {
        try {
            if (files == null || files.length == 0) {
                return ResponseEntity.badRequest().body("No files provided");
            }

            List<String> uploadedPaths = fileUploadService.uploadFiles(files);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Files uploaded successfully");
            response.put("count", uploadedPaths.size());
            response.put("paths", uploadedPaths);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Error uploading files: " + e.getMessage());
        }
    }

    @GetMapping("/list")
    public ResponseEntity<?> listUploads() {
        try {
            List<String> files = fileUploadService.listUploadedFiles();
            return ResponseEntity.ok(files);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Error listing files: " + e.getMessage());
        }
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clearUploads() {
        try {
            fileUploadService.clearUploads();
            return ResponseEntity.ok("All uploads cleared");
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Error clearing uploads: " + e.getMessage());
        }
    }
}