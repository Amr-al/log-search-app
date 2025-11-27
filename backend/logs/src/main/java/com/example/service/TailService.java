package com.example.service;

import com.example.dto.TailResponse;
import org.apache.commons.io.input.ReversedLinesFileReader;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
public class TailService {

    private static final long MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB
    private static final int MAX_LINES = 10000;
    private static final int MAX_LINE_LENGTH = 1000;

    public TailResponse getTailFromUpload(MultipartFile file, int numLines) throws IOException {

        if (file.isEmpty()) {
            throw new IOException("File is empty");
        }

        long fileSize = file.getSize();
        if (fileSize > MAX_FILE_SIZE) {
            throw new IOException(String.format(
                    "File too large: %.2f MB (max: %.2f MB)",
                    fileSize / (1024.0 * 1024.0),
                    MAX_FILE_SIZE / (1024.0 * 1024.0)
            ));
        }

        numLines = Math.min(numLines, MAX_LINES);

        List<String> lines = readLinesFromUpload(file, numLines);

        return new TailResponse(
                file.getOriginalFilename(),
                "uploaded",
                fileSize,
                lines.size(),
                numLines,
                lines
        );
    }

    private List<String> readLinesFromUpload(MultipartFile multipartFile, int numLines) throws IOException {

        File tempFile = File.createTempFile("upload-", ".tmp");
        multipartFile.transferTo(tempFile);

        List<String> result = new ArrayList<>();

        // Use ReversedLinesFileReader to read from the end
        try (ReversedLinesFileReader reversedReader = new ReversedLinesFileReader(
                tempFile,
                StandardCharsets.UTF_8
        )) {
            String line;
            int count = 0;
            while ((line = reversedReader.readLine()) != null && count < numLines) {
                // If you have a truncateLine method, apply it here
                result.add(truncateLine(line));
                count++;
            }
        }

        // Clean up temp file
        tempFile.delete();

        return result;
    }
    private String truncateLine(String line) {
        if (line == null) return "";
        if (line.length() <= MAX_LINE_LENGTH) return line;
        return line.substring(0, MAX_LINE_LENGTH) + "... [truncated]";
    }
}