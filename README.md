# FastAPI + React = ❤️

A demo project showcasing FastAPI (Python) and React (TypeScript) working together in a single repository. Features a simple todo list application with full CRUD functionality, deployed as a single container using Podman.

## 🏗️ Project Structure

```
fastapi-react/
├── server/          # FastAPI backend
│   ├── main.py      # API endpoints & database logic
│   ├── pyproject.toml
│   └── uv.lock
├── client/          # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── App.tsx
│   │   └── types.ts
│   ├── package.json
│   └── vite.config.ts
├── docs/            # Architecture & implementation docs
├── Containerfile    # Multi-stage container build
└── compose.yaml     # Podman Compose configuration
```

## ✨ Features

- **Backend:** FastAPI with async/await, fully typed Python 3.14+, SQLite database
- **Frontend:** React 19 + TypeScript + Vite with hot module replacement
- **Database:** SQLite with async operations using `aiosqlite`
- **Containerization:** Multi-stage build with Node.js 24 and Python 3.14
- **Deployment:** Single container deployment with Podman Compose
- **Code Quality:** `ruff` linting and formatting for Python

## 🚀 Quick Start

### Prerequisites

- **Python 3.14+**
- **Node.js 24+**
- **uv** (Python package manager): `pip install uv`
- **Podman** (for containerization)

### Local Development

#### 1. Backend Setup

```bash
cd server

# Create virtual environment and install dependencies
uv venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Sync dependencies
uv sync

# Run the FastAPI server
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend runs at: http://localhost:8000
- API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/api/health

#### 2. Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend runs at: http://localhost:5173

Vite proxy configuration automatically forwards `/api/*` requests to the backend at `http://localhost:8000`.

### Production Deployment with Podman

#### Build and Run with Podman Compose

```bash
# Build and start the container
podman-compose up -d

# View logs
podman-compose logs -f

# Stop the container
podman-compose down
```

Application accessible at: http://localhost:8000

#### Manual Container Build

```bash
# Build the container
podman build -t fastapi-react-app -f Containerfile .

# Run the container
podman run -d \
  --name fastapi-react-app \
  -p 8000:8000 \
  -v ./server/todos.db:/app/server/todos.db \
  fastapi-react-app

# View logs
podman logs -f fastapi-react-app

# Stop and remove
podman stop fastapi-react-app
podman rm fastapi-react-app
```

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/todos` | List all todos |
| POST | `/api/todos` | Create a new todo |
| PUT | `/api/todos/{id}` | Update a todo |
| DELETE | `/api/todos/{id}` | Delete a todo |
| GET | `/api/health` | Health check |

### Example API Usage

```bash
# Create a todo
curl -X POST http://localhost:8000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn FastAPI"}'

# List all todos
curl http://localhost:8000/api/todos

# Update a todo
curl -X PUT http://localhost:8000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# Delete a todo
curl -X DELETE http://localhost:8000/api/todos/1
```

## 🧪 Testing & Code Quality

### Backend

```bash
cd server

# Run linter
uv run ruff check .

# Format code
uv run ruff format .

# Run both
uv run ruff check . && uv run ruff format .
```

### Frontend

```bash
cd client

# Run linter
npm run lint

# Type check
npm run build  # Runs tsc -b
```

## 🛠️ Development Workflow

1. **Start Backend:**
   ```bash
   cd server
   uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

2. **Start Frontend (in new terminal):**
   ```bash
   cd client
   npm run dev
   ```

3. **Make Changes:**
   - Backend: Edit `server/main.py` (auto-reloads)
   - Frontend: Edit `client/src/App.tsx` (HMR updates)

4. **Test Changes:**
   - Open http://localhost:5173
   - API calls proxy to backend automatically

## 📦 Container Architecture

The [`Containerfile`](Containerfile) uses a multi-stage build:

1. **Stage 1 (frontend-builder):** 
   - Uses `node:24-alpine`
   - Runs `npm ci` and `npm run build`
   - Produces static files in `dist/`

2. **Stage 2 (production):**
   - Uses `python:3.14-slim`
   - Installs `uv` and Python dependencies
   - Copies backend code and built frontend
   - Serves everything through FastAPI

## 🗂️ Database

- **Type:** SQLite (async operations with `aiosqlite`)
- **Location:** `server/todos.db`
- **Persistence:** Volume-mounted in container at `/app/server/todos.db`
- **Schema:**
  ```sql
  CREATE TABLE todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      completed BOOLEAN DEFAULT FALSE,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
  ```

## 📚 Additional Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) - System architecture and design decisions
- [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) - Detailed implementation guide

## 🎯 Design Principles

- **Simplicity:** Minimal dependencies, straightforward architecture
- **Type Safety:** Fully typed Python (with type hints) and TypeScript
- **Async/Await:** All FastAPI endpoints use async patterns
- **Single Container:** Both frontend and backend in one deployment unit
- **Developer Experience:** Fast reload, clear error messages, good defaults

## 📝 License

This is a demo project for educational purposes.

## 🤝 Contributing

This is a demo project, but feel free to use it as a template for your own FastAPI + React applications!
