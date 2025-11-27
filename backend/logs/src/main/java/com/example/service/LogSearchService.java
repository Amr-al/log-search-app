package com.example.service;

import com.example.dto.SearchProgress;
import com.example.dto.SearchResult;
import com.example.dto.FileInfo;
import org.apache.commons.io.input.ReversedLinesFileReader;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Pattern;

@Service
public class LogSearchService {
    private static final long MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100MB
    private static final long FILE_TIMEOUT_SECONDS = 30;
    private static final int MAX_RESULTS = 500;
    private static final int MAX_LINE_LENGTH = 1000;
    private static final int MAX_MATCHES_PER_FILE = 200;


    // Callback interface for streaming results
    @FunctionalInterface
    public interface ResultCallback {
        void onResult(SearchResult result);
    }

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    private final ExecutorService executorService =
            Executors.newFixedThreadPool(Runtime.getRuntime().availableProcessors());

    /**
     * Search logs across multiple paths (files or directories)
     */
    public void searchLogs(String query, List<String> paths,
                           boolean useRegex, boolean reverseOrder)
            throws IOException, InterruptedException, ExecutionException {

        // Collect all files to search
        List<File> allFiles = new ArrayList<>();
        Map<File, String> fileToSourceMap = new HashMap<>();

        for (String path : paths) {
            File file = new File(path);
            if (!file.exists()) {
                System.err.println("Path does not exist: " + path);
                continue;
            }

            if (file.isDirectory()) {
                List<File> filesInDir = getLogFiles(path);
                for (File f : filesInDir) {
                    allFiles.add(f);
                    fileToSourceMap.put(f, path);
                }
            } else if (file.getName().toLowerCase().endsWith(".log")) {
                allFiles.add(file);
                fileToSourceMap.put(file, path);
            }
        }

        if (allFiles.isEmpty()) {
            return;
        }

        AtomicInteger filesProcessed = new AtomicInteger(0);
        AtomicInteger matchesFound = new AtomicInteger(0);

        Pattern pattern = useRegex ? Pattern.compile(query) : null;

        AtomicBoolean MAX_REACHED = new AtomicBoolean(false);

        List<CompletableFuture<List<SearchResult>>> futures = allFiles.stream()
                .map(file -> CompletableFuture.supplyAsync(() -> {
                    try {
                        String source = fileToSourceMap.get(file);
                        String fullPath = file.getAbsolutePath();
                        if(MAX_REACHED.get())
                            return Collections.<SearchResult>emptyList();
                        List<SearchResult> results = searchFile(
                                file, fullPath, source, query, pattern, reverseOrder
                        );

                        int processed = filesProcessed.incrementAndGet();
                        int matches = matchesFound.addAndGet(results.size());

                        if(matches > MAX_RESULTS){
                            MAX_REACHED.set(true);
                        }

                        sendProgress(processed, allFiles.size(), matches, file.getName(), false);

                        results.forEach(result -> sendResult(result));

                        return results;
                    } catch (IOException e) {
                        System.err.println("Error processing file: " + file.getName());
                        return Collections.<SearchResult>emptyList();
                    }
                }, executorService))
                .toList();

        CompletableFuture<Void> allFutures = CompletableFuture.allOf(
                futures.toArray(new CompletableFuture[0])
        );

        allFutures.join();

        sendProgress(filesProcessed.get(), allFiles.size(), matchesFound.get(), "", true);
    }


    public void searchInFile(String filePath, String query, boolean useRegex)
            throws IOException, InterruptedException, ExecutionException {

        File file = new File(filePath);
        if (!file.exists()) {
            throw new IOException("File does not exist: " + filePath);
        }

        if (!file.isFile()) {
            throw new IOException("Path is not a file: " + filePath);
        }

        Pattern pattern = useRegex ? Pattern.compile(query) : null;

        AtomicInteger matchesFound = new AtomicInteger(0);

        // Execute search asynchronously
        CompletableFuture<List<SearchResult>> future = CompletableFuture.supplyAsync(() -> {
            try {
                List<SearchResult> results = searchFile(
                        file,
                        file.getAbsolutePath(),
                        filePath,
                        query,
                        pattern,
                        false
                );

                int matches = matchesFound.addAndGet(results.size());

                sendProgress(1, 1, matches, file.getName(), false);

                results.forEach(result -> sendResult(result));

                sendProgress(1, 1, matches, "", true);

                return results;
            } catch (IOException e) {
                System.err.println("Error processing file: " + file.getName());
                return Collections.<SearchResult>emptyList();
            }
        }, executorService);

        future.join();

    }

    private List<SearchResult> searchFile(File file, String fullPath, String source,
                                          String query, Pattern pattern, boolean reverseOrder)
            throws IOException {

        List<SearchResult> results = new ArrayList<>();

        // FILE SIZE CHECK
        long fileSize = file.length();
        if (fileSize > MAX_FILE_SIZE_BYTES) {
            System.err.printf(
                    "Skipping large file: %s (%.2f MB)%n",
                    file.getName(),
                    fileSize / (1024.0 * 1024.0)
            );
            return results;
        }

        if (fileSize == 0) {
            return results;
        }

        // TIMEOUT MECHANISM
        CompletableFuture<List<SearchResult>> future = CompletableFuture.supplyAsync(() -> {
            try {
                if (reverseOrder) {
                    return searchFileReversed(file, fullPath, source, query, pattern);
                } else {
                    return searchFileForward(file, fullPath, source, query, pattern);
                }
            }catch (IOException e) {
                throw new RuntimeException(e);
            }
        }, executorService).orTimeout(FILE_TIMEOUT_SECONDS, TimeUnit.SECONDS);

        try {
            return future.get();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return Collections.emptyList();
        } catch (ExecutionException e) {
            if (e.getCause() instanceof TimeoutException) {
                System.err.println("Timeout: " + file.getName() + " " + e.getMessage());
            } else {
                System.err.println("Error: " + file.getName() + " " + e.getMessage());
            }
            return Collections.emptyList();
        }
    }

    private List<SearchResult> searchFileForward(File file, String fullPath, String source,
                                                 String query, Pattern pattern)
            throws IOException {

        List<SearchResult> results = new ArrayList<>();
        int lineNumber = 0;

        try (BufferedReader reader = new BufferedReader(new FileReader(file), 8192)) {
            String line;
            while ((line = reader.readLine()) != null) {
                lineNumber++;

                if (Thread.currentThread().isInterrupted()) {
                    break;
                }

                boolean matches = pattern != null
                        ? pattern.matcher(line).find()
                        : line.toLowerCase().contains(query.toLowerCase());

                if (matches) {
                    String truncatedLine = truncateLine(line);

                    results.add(new SearchResult(
                            file.getName(),
                            fullPath,
                            source,
                            lineNumber,
                            truncatedLine
                    ));

                    // STOP IMMEDIATELY when limit reached
                    if (results.size() >= MAX_MATCHES_PER_FILE) {
                        System.err.println("Max matches reached for: " + file.getName());
                        break;
                    }
                }
            }
        }

        return results;
    }

    private List<SearchResult> searchFileReversed(File file, String fullPath, String source,
                                                  String query, Pattern pattern)
            throws IOException {

        List<SearchResult> matches = new ArrayList<>();
        int lineNumber = 0;

        try (ReversedLinesFileReader reader = new ReversedLinesFileReader(file, StandardCharsets.UTF_8 )) {
            String line;

            while ((line = reader.readLine()) != null) {
                lineNumber++;

                if (Thread.currentThread().isInterrupted()) {
                    break;
                }

                boolean matchFound = pattern != null
                        ? pattern.matcher(line).find()
                        : line.toLowerCase().contains(query.toLowerCase());

                if (matchFound) {
                    String truncatedLine = truncateLine(line);

                    matches.add(new SearchResult(
                            file.getName(),
                            fullPath,
                            source,
                            lineNumber,
                            truncatedLine
                    ));

                    // STOP IMMEDIATELY when limit reached
                    if (matches.size() >= MAX_MATCHES_PER_FILE) {
                        System.err.println("Max matches reached for: " + file.getName());
                        break;
                    }
                }
            }
        }

        return matches;
    }

    private String truncateLine(String line) {
        if (line == null) return "";
        if (line.length() <= MAX_LINE_LENGTH) {
            return line;
        }
        return line.substring(0, MAX_LINE_LENGTH) + "... [truncated]";
    }

    private List<File> getLogFiles(String directoryPath) throws IOException {
        Path dir = Paths.get(directoryPath);

        if (!Files.exists(dir)) {
            throw new IOException("Directory does not exist: " + directoryPath);
        }

        if (!Files.isDirectory(dir)) {
            throw new IOException("Path is not a directory: " + directoryPath);
        }

        try (DirectoryStream<Path> stream = Files.newDirectoryStream(dir, "*.log")) {
            List<File> files = new ArrayList<>();
            stream.forEach(path -> files.add(path.toFile()));
            return files;
        }
    }

    public List<FileInfo> getFilesInfo(List<String> directoryPaths) {
        List<FileInfo> filesInfo = new ArrayList<>();

        for (String directoryPath : directoryPaths) {
            try {
                List<File> files = getLogFiles(directoryPath);
                for (File file : files) {
                    filesInfo.add(new FileInfo(
                            file.getName(),
                            file.getAbsolutePath(),
                            directoryPath,
                            file.length()
                    ));
                }
            } catch (IOException e) {
                System.err.println("Error accessing directory: " + directoryPath);
            }
        }

        return filesInfo;
    }


    private void sendProgress(int processed, int total, int matches,
                              String currentFile, boolean completed) {
        SearchProgress progress = new SearchProgress(
                processed, total, matches, currentFile, completed
        );
        messagingTemplate.convertAndSend("/topic/progress", progress);
    }

    private void sendResult(SearchResult result) {
        messagingTemplate.convertAndSend("/topic/results", result);
    }

}