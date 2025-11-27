package com.example.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class FileUploadService {

    @Value("${file.upload.dir:./uploads}")
    private String uploadDirectory;

    public List<String> uploadFiles(MultipartFile[] files) throws IOException {
        Path uploadPath = Paths.get(uploadDirectory).toAbsolutePath().normalize();

        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        List<String> uploadedPaths = new ArrayList<>();

        for (MultipartFile file : files) {
            if (file.isEmpty()) continue;

            String fileName = file.getOriginalFilename();
            if (fileName == null) continue;

            // Sanitize filename
            fileName = fileName.replaceAll("[^a-zA-Z0-9._-]", "_");

            Path filePath = uploadPath.resolve(fileName).normalize();

            // Security check
            if (!filePath.startsWith(uploadPath)) {
                throw new IOException("Invalid file path");
            }

            // Ensure parent directory exists
            Files.createDirectories(filePath.getParent());

            // Save file
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, filePath, StandardCopyOption.REPLACE_EXISTING);
            }

            uploadedPaths.add(filePath.toString());
        }

        return uploadedPaths;
    }

    public List<String> listUploadedFiles() throws IOException {
        Path uploadPath = Paths.get(uploadDirectory).toAbsolutePath().normalize();

        if (!Files.exists(uploadPath)) {
            return Collections.emptyList();
        }

        return Files.walk(uploadPath)
                .filter(Files::isRegularFile)
                .filter(path -> path.toString().endsWith(".log"))
                .map(Path::toString)
                .collect(Collectors.toList());
    }

    public void clearUploads() throws IOException {
        Path uploadPath = Paths.get(uploadDirectory).toAbsolutePath().normalize();

        if (Files.exists(uploadPath)) {
            Files.walk(uploadPath)
                    .sorted(Comparator.reverseOrder())
                    .map(Path::toFile)
                    .forEach(File::delete);

            // Recreate directory
            Files.createDirectories(uploadPath);
        }
    }
}