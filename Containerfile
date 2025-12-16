# Stage 1: Build React frontend
FROM node:24-alpine AS frontend-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Stage 2: Production Python runtime
FROM python:3.14-slim
WORKDIR /app

# Install uv
RUN pip install --no-cache-dir uv

# Copy dependency files
COPY server/pyproject.toml server/uv.lock* ./

# Install dependencies with uv (no dev dependencies)
RUN uv sync --no-dev

# Copy backend code
COPY server/ ./server/

# Copy built frontend from stage 1
COPY --from=frontend-builder /app/client/dist ./static

# Expose port
EXPOSE 8000

# Run FastAPI server using uv's python
CMD ["uv", "run", "uvicorn", "server.main:app", "--host", "0.0.0.0", "--port", "8000"]
