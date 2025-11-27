
# 🔍 Log Search System

A high-performance, real-time log analysis tool built with Spring Boot and React TypeScript. Search through massive log files efficiently with parallel processing and live results streaming.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Java](https://img.shields.io/badge/Java-17-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-green.svg)
![React](https://img.shields.io/badge/React-18-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue.svg)

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Usage](#usage)
- [Configuration](#configuration)
- [Performance](#performance)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Core Functionality
- 🚀 **Multi-threaded Search**: Parallel processing across all CPU cores
- 🔄 **Real-time Results**: WebSocket streaming for instant feedback
- 📁 **Multiple File Support**: Upload and search multiple log files or directories
- ⏮️ **Reverse Reading**: Read files from end to start (newest logs first)
- 🎯 **Regex Support**: Advanced pattern matching capabilities
- 📊 **Live Statistics**: Real-time progress tracking and metrics

### User Experience
- 🎨 **Modern UI**: Dark theme with Tailwind CSS
- 📄 **Pagination**: Handle thousands of results smoothly
- 📋 **Copy to Clipboard**: One-click file path copying
- 🏷️ **Log Level Highlighting**: Visual distinction for ERROR/WARN/INFO/DEBUG
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile
- 🔍 **Collapsible Paths**: Clean result display

### Performance
- ⚡ **Memory Efficient**: Streams large files without loading into memory
- 🎯 **Smart Threading**: Optimal thread pool based on CPU cores
- 📊 **Handles Large Scale**: Process 100+ files simultaneously
- 🚄 **Fast Results**: Sub-second search for small to medium files

## 🛠️ Tech Stack

### Backend
```
Java 17
Spring Boot 3.2.0
  ├── Spring Web
  ├── Spring WebSocket
  └── Spring Messaging
Maven
```

### Frontend
```
React 18.2
TypeScript 5.2
Vite 5.0
Tailwind CSS 3.4
SockJS Client 1.6
STOMP.js 7.0
Lucide React (Icons)
```

## 🏗️ Architecture
```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend                        │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ File Upload │  │ Search Input │  │   Results    │  │
│  └─────────────┘  └──────────────┘  └──────────────┘  │
└────────────────────────┬────────────────────────────────┘
                         │ WebSocket (STOMP/SockJS)
                         │ HTTP/REST
┌────────────────────────┴────────────────────────────────┐
│                  Spring Boot Backend                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │ Controllers  │  │   Services   │  │ Thread Pool  │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│         │                  │                  │         │
│         └──────────────────┴──────────────────┘         │
│                           │                              │
│                  ┌────────┴────────┐                    │
│                  │  File System    │                    │
│                  └─────────────────┘                    │
└─────────────────────────────────────────────────────────┘
```

### Key Components

**Backend:**
- `LogSearchService`: Multi-threaded search orchestration
- `FileUploadService`: File upload and management
- `WebSocketConfig`: Real-time communication setup
- `ExecutorService`: Thread pool management

**Frontend:**
- `App.tsx`: Main application container
- `FileUpload.tsx`: File/directory upload
- `SearchResults.tsx`: Results display with pagination
- `StatsGrid.tsx`: Real-time statistics

## 📦 Prerequisites

### Backend
- Java 17 or higher
- Maven 3.6 or higher

### Frontend
- Node.js 16 or higher
- npm 8 or higher

## 🚀 Installation

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/log-search-system.git
cd log-search-system
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
./mvnw clean install

# Run application
./mvnw spring-boot:run
```

Backend will start on `http://localhost:8080`

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will start on `http://localhost:3000`

## 📖 Usage

### 1. Upload Files

**Option A: Multiple Files**
- Click "Select log files"
- Hold Ctrl (Windows) or Cmd (Mac)
- Select multiple .log files
- Click "Open"

**Option B: Directory**
- Click "Select directory"
- Choose folder containing log files
- All .log files will be uploaded automatically

### 2. Search

1. Enter search query in the search box
2. (Optional) Enable "Use Regular Expression"
3. Click "Search" or press Enter
4. Results appear in real-time (newest first)

### 3. View Results

- Results are paginated (25/50/100/200 per page)
- Click file path to expand full path
- Click copy icon to copy path to clipboard
- Log levels are color-coded (ERROR=Red, WARN=Yellow, INFO=Blue, DEBUG=Purple)

## ⚙️ Configuration

### Backend Configuration

**application.properties:**
```properties
server.port=8080

# File upload directory
file.upload.dir=${user.home}/log-search-uploads

# File size limits
spring.servlet.multipart.max-file-size=100MB
spring.servlet.multipart.max-request-size=100MB
```

### Frontend Configuration

**Environment Variables (.env):**
```env
VITE_API_URL=http://localhost:8080
VITE_WS_URL=http://localhost:8080/ws-search
```

## 📊 Performance

### Benchmarks

| Scenario | Files | Lines | Time | Memory |
|----------|-------|-------|------|--------|
| Small | 10 | 10,000 | < 1s | 50MB |
| Medium | 50 | 500,000 | < 3s | 150MB |
| Large | 100 | 1,000,000 | < 10s | 300MB |

### Optimization Tips

1. **Thread Pool Size**: Automatically set to CPU cores
2. **Pagination**: Default 50 results per page
3. **File Size**: Works best with files < 100MB
4. **Concurrent Files**: Optimal performance with < 100 files


## 🔧 API Documentation

### REST Endpoints

**Upload Files**
```http
POST /api/upload/files
Content-Type: multipart/form-data

Response: {
  "count": 3,
  "paths": ["/path/to/file1.log", ...]
}
```

**List Uploaded Files**
```http
GET /api/upload/list

Response: ["/path/to/file1.log", ...]
```

**Start Search**
```http
POST /api/search
Content-Type: application/json

Body: {
  "query": "ERROR",
  "paths": ["/path/to/file.log"],
  "useRegex": false,
  "reverseRead": true
}
```

**Clear Uploads**
```http
DELETE /api/upload/clear
```

### WebSocket Topics

**Subscribe to Progress**
```javascript
/topic/progress
```

**Subscribe to Results**
```javascript
/topic/results
```


## 🐛 Troubleshooting

### Common Issues

**WebSocket Connection Failed**
```
Solution: Check backend is running on port 8080
curl http://localhost:8080/api/search/health
```


## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

### Coding Standards
- Backend: Follow Java coding conventions
- Frontend: Use TypeScript strict mode
- Format code before committing
- Write meaningful commit messages


## 👨‍💻 Author

**Amr Mohamed**
- LinkedIn: www.linkedin.com/in/amr-mohamed-356414211
- Email: amrmohamed09@gmail.com

## 🙏 Acknowledgments

- Spring Boot team for excellent framework
- React team for amazing library
- Tailwind CSS for beautiful utilities
- Lucide for clean icons



## 📈 Changelog

### Version 1.0.0 (2024-01-15)
- Initial release
- Multi-threaded search
- WebSocket real-time updates
- File upload support
- Pagination

---

Made by Amr Mohamed


