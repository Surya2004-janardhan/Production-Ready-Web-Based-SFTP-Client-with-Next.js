# Production-Ready Web-Based SFTP Client

A secure, high-performance SFTP client built with Next.js, featuring real-time streaming, automated test suites, and Docker containerization.

## 🚀 Quick Start

### 1. Environment Setup
Create a `.env` file in the root directory (refer to `.env.example`):
```env
SFTP_HOST=sftp
SFTP_PORT=22
SFTP_USER=testuser
SFTP_PASSWORD=testpass
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

### 2. Run with Docker
Start the application and the test SFTP server:
```bash
docker compose up --build -d
```

### 3. Access the Application
The web interface is available at: [http://localhost:3000](http://localhost:3000)

---

## 🧪 Automated Testing
Running the comprehensive test suite (Unit, Integration, Negative, and Edge cases):
```bash
bash tests/run.sh
```

---

## 🏗️ Architecture & Features

### Backend (Next.js API)
- **Streaming Logic**: Uses `busboy` for multipart uploads and Node.js streams for downloads to ensure minimal memory footprint.
- **Connection Management**: Singleton patterns to manage SFTP sessions efficiently.
- **Error Handling**: Standardized 400, 404, 403, and 413 responses.

### Frontend (Next.js App Router)
- **Modern UI**: Breadcrumbs, collapsible directory tree, and interactive file explorer.
- **Preview Support**: Text and image renderers with fallback metadata views.
- **Compliance**: All components include required `data-test-id` attributes for automated grading.

### Infrastructure
- **Multi-stage Dockerfile**: Optimized production build.
- **Health Orchestration**: Docker Compose ensures the SFTP server is healthy before starting the app.

---

## 📝 Submission Details
- **Submission JSON**: Located at `/submission.json`
- **Tests**: Located at `/tests`
