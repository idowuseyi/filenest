# FileNest 🗂️

A production-ready **GraphQL API** for file upload and management with real-time updates, built with NestJS, TypeORM, PostgreSQL, and MinIO.

## ✨ Features

- 🔐 **JWT Authentication** - Secure signup and login
- 📁 **File Upload** - Upload files with MinIO object storage
- 📊 **Metrics Dashboard** - Track upload statistics per user
- ⚡ **Real-time Updates** - GraphQL subscriptions for upload notifications
- 🎯 **Pagination** - Efficient file listing with limit/offset
- ✅ **Validation** - File size limits and input validation
- 🐳 **Docker Ready** - Containerized deployment
- 🧪 **Tested** - Unit and e2e tests included

## 🧠 Tech Stack

- **NestJS** - Progressive Node.js framework
- **GraphQL** - API query language with Apollo Server
- **TypeORM** - ORM for PostgreSQL
- **PostgreSQL** - Relational database
- **MinIO** - S3-compatible object storage
- **TypeScript** - Type-safe development
- **Jest** - Testing framework

## 📋 Prerequisites

- Node.js 20+ and pnpm
- Docker and Docker Compose
- PostgreSQL (via Docker)
- MinIO (via Docker)

## 🚀 Getting Started

### 1. Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd filenest

# Install dependencies
pnpm install
```

### 2. Environment Setup

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Update the `.env` file with your settings:

```env
# Application
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://postgres:secret@localhost:5532/filenest-db

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=filenest-uploads

# File Upload (10MB limit)
MAX_FILE_SIZE=10485760
```

### 3. Start Services

```bash
# Start PostgreSQL and MinIO
docker compose up -d

# Verify services are running
docker compose ps
```

### 4. Run the Application

```bash
# Development mode with hot reload
pnpm run start:dev

# Production mode
pnpm run build
pnpm run start:prod
```

The API will be available at:

- **GraphQL Playground**: http://localhost:3000/graphql
- **GraphQL Endpoint**: http://localhost:3000/graphql

## 📚 GraphQL API

### Authentication

#### Signup

```graphql
mutation {
  signup(
    signupInput: { email: "user@example.com", password: "SecurePass123!" }
  ) {
    access_token
  }
}
```

#### Login

```graphql
mutation {
  login(loginInput: { email: "user@example.com", password: "SecurePass123!" }) {
    access_token
  }
}
```

### Queries (Authenticated)

#### Get Current User

```graphql
query {
  me {
    id
    email
  }
}
```

#### Get My Files (with pagination)

```graphql
query {
  myFiles(limit: 10, offset: 0) {
    id
    filename
    mimetype
    size
    storagePath
    createdAt
  }
}
```

#### Get Upload Metrics

```graphql
query {
  myUploadMetrics {
    totalFiles
    totalStorage
    uploadsPerDay
  }
}
```

### Mutations (Authenticated)

#### Upload File

```graphql
mutation ($file: Upload!) {
  uploadFile(file: $file) {
    id
    filename
    mimetype
    size
    createdAt
  }
}
```

**Using cURL:**

```bash
curl -X POST http://localhost:3000/graphql \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F operations='{"query":"mutation($file: Upload!) { uploadFile(file: $file) { id filename size } }","variables":{"file":null}}' \
  -F map='{"0":["variables.file"]}' \
  -F 0=@/path/to/your/file.pdf
```

```bash
curl -X POST http://localhost:3200/graphql \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2ZGIzNThlYS0yZmYyLTQyMWUtYjZmNy04MGE1NmYyOGUzYmUiLCJpYXQiOjE3NzA3MDU5MzksImV4cCI6MTc3MDc5MjMzOX0.zNx8rHESRx_xZBDk3xF2TVYVThy3fA9DP49kwTJq5bU" \
  -H "apollo-require-preflight: true" \
  -F operations='{"query":"mutation($file: Upload!) { uploadFile(file: $file) { id filename size } }","variables":{"file":null}}' \
  -F map='{"0":["variables.file"]}' \
  -F 0=@./WPA.png
```

```bash
curl -X POST http://localhost:3200/graphql \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2ZGIzNThlYS0yZmYyLTQyMWUtYjZmNy04MGE1NmYyOGUzYmUiLCJpYXQiOjE3NzA3MDU5MzksImV4cCI6MTc3MDc5MjMzOX0.zNx8rHESRx_xZBDk3xF2TVYVThy3fA9DP49kwTJq5bU" \
  -H "x-apollo-operation-name: uploadFile" \
  -F operations='{"query":"mutation($file: Upload!) { uploadFile(file: $file) { id filename size } }","variables":{"file":null}}' \
  -F map='{"0":["variables.file"]}' \
  -F 0=@./WPA.png
```

### Subscriptions (Real-time)

#### Listen for File Uploads

```graphql
subscription {
  fileUploaded {
    id
    filename
    size
    createdAt
  }
}
```

## 🧪 Testing

```bash
# Unit tests
pnpm run test

# E2E tests
pnpm run test:e2e

# Test coverage
pnpm run test:cov
```

## 🐳 Docker Deployment

### Build Docker Image

```bash
docker build -t filenest-api .
```

### Run with Docker Compose

```bash
docker compose up -d
```

## 🌐 Deploy to Render

### Prerequisites

1. Create a [Render](https://render.com) account
2. Create a PostgreSQL database on Render
3. Set up MinIO or use S3-compatible service

### Deployment Steps

1. **Create Web Service**
   - Connect your GitHub repository
   - Select "Docker" as environment
   - Set build command: (auto-detected from Dockerfile)

2. **Environment Variables**

   Add these in Render dashboard:

   ```
   NODE_ENV=production
   PORT=3000
   DATABASE_URL=<your-render-postgres-url>
   JWT_SECRET=<strong-random-secret>
   JWT_EXPIRES_IN=7d
   MINIO_ENDPOINT=<your-minio-host>
   MINIO_PORT=443
   MINIO_USE_SSL=true
   MINIO_ACCESS_KEY=<your-access-key>
   MINIO_SECRET_KEY=<your-secret-key>
   MINIO_BUCKET=filenest-uploads
   MAX_FILE_SIZE=10485760
   ```

3. **Deploy**
   - Click "Create Web Service"
   - Render will auto-deploy on every push to main branch

### Using MinIO Cloud

```bash
# Alternative: Use MinIO Cloud (Free tier available)
# https://min.io/pricing

MINIO_ENDPOINT=play.min.io
MINIO_PORT=443
MINIO_USE_SSL=true
```

## 📁 Project Structure

```
src/
├── auth/              # Authentication module (JWT, guards, strategies)
├── users/             # User management (entities, services, resolvers)
├── files/             # File upload (entities, services, resolvers)
├── metrics/           # Upload metrics (resolvers, services)
├── storage/           # MinIO service
├── common/            # Shared utilities (decorators, guards, pubsub)
├── config/            # Configuration files
└── main.ts           # Application entry point
```

## 🔒 Security Considerations

- ✅ JWT token-based authentication
- ✅ Password hashing with bcrypt
- ✅ File size validation (10MB default)
- ✅ Input validation with class-validator
- ✅ CORS enabled for frontend integration
- ⚠️ Change `JWT_SECRET` in production
- ⚠️ Use HTTPS in production
- ⚠️ Implement rate limiting for production (optional)

## 🎯 Design Decisions

### Why MinIO?

- S3-compatible API
- Easy Docker deployment
- Free and open-source
- Seamless migration to AWS S3 if needed

### Why GraphQL?

- Single endpoint for all operations
- Strong typing with TypeScript
- Real-time subscriptions built-in
- Efficient data fetching (no over/under-fetching)

### File Size Calculation

Files are buffered to calculate exact size before upload, ensuring accurate validation and storage metrics.

### Pagination

Implemented with `limit` and `offset` for efficient querying of large file lists.

## 🐛 Troubleshooting

### MinIO Connection Failed

```bash
# Ensure MinIO is running
docker compose ps

# Check MinIO logs
docker compose logs minio

# Access MinIO Console: http://localhost:9001
# Login: minioadmin / minioadmin
```

### Database Connection Failed

```bash
# Check PostgreSQL is running
docker compose ps db

# Verify DATABASE_URL in .env matches docker-compose.yml
```

### File Upload Fails

```bash
# Verify MinIO bucket exists (auto-created on startup)
# Check file size is under MAX_FILE_SIZE limit
# Ensure JWT token is valid
```

## 📝 License

This project is licensed under the UNLICENSED License.

## 👨‍💻 Author

Built with ❤️ for the NestJS Backend Developer assessment.

---

**Need help?** Check the [NestJS documentation](https://docs.nestjs.com) or [GraphQL documentation](https://graphql.org/learn/).
