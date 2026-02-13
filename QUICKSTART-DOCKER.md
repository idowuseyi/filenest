# 🐳 Quick Docker Deployment Guide

## Full Stack Deployment (One Command)

Deploy the complete FileNest application with a single command:

```bash
# Build and start all services
docker compose up -d

# View logs
docker compose logs -f api

# Access the application
# GraphQL API: http://localhost:3000/graphql
# MinIO Console: http://localhost:9001
```

## Development Mode (Hot Reload)

For local development with hot-reload capability:

```bash
# Start only infrastructure (database + MinIO)
docker compose -f docker-compose.dev.yml up -d

# Run app locally
pnpm run start:dev
```

## Useful Commands

```bash
# Check status
docker compose ps

# View logs
docker compose logs -f        # All services
docker compose logs -f api    # API only
docker compose logs -f db     # Database only

# Restart services
docker compose restart api

# Rebuild after code changes
docker compose up -d --build api

# Stop services
docker compose down

# Stop and remove all data
docker compose down -v
```

## Files Overview

- **`docker-compose.yml`** - Full stack (API + DB + MinIO)
- **`docker-compose.dev.yml`** - Dev mode (DB + MinIO only)
- **`Dockerfile`** - Production API image
- **`.env.docker`** - Docker environment variables

## Troubleshooting

**Port already in use:**

```bash
# Stop conflicting services
docker compose -f docker-compose.dev.yml down
pkill -f "nest start"

# Then start full stack
docker compose up -d
```

**Fresh start:**

```bash
docker compose down -v
docker compose up -d --build
```

For detailed documentation, see [DOCKER.md](./DOCKER.md)
