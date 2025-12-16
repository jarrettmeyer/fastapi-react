# Implementation Plan: FastAPI + React Todo Application

## Implementation Todo List

Below is the step-by-step implementation plan. Each task is designed to be executed independently and in sequence.

### Phase 1: Backend Setup

- [x] Create virtual environment with `uv venv` in [`server/`](server/) directory
- [x] Initialize uv project with `uv init` (creates pyproject.toml)
- [x] Add Python dependencies with `uv add fastapi uvicorn[standard] pydantic ruff`
- [x] Configure ruff in [`server/pyproject.toml`](server/pyproject.toml) or [`server/ruff.toml`](server/ruff.toml)
- [x] Create [`server/main.py`](server/main.py) with typed async FastAPI app skeleton
- [x] Implement async SQLite database initialization in [`server/main.py`](server/main.py) with aiosqlite
- [x] Implement async GET `/api/todos` endpoint to list all todos
- [x] Implement async POST `/api/todos` endpoint to create a new todo
- [x] Implement async PUT `/api/todos/{id}` endpoint to update a todo
- [x] Implement async DELETE `/api/todos/{id}` endpoint to delete a todo
- [x] Implement async GET `/api/health` endpoint for health checks
- [x] Configure CORS middleware in [`server/main.py`](server/main.py)
- [x] Configure static file serving for React build in [`server/main.py`](server/main.py)
- [x] Run `ruff check` and `ruff format` to ensure code quality

### Phase 2: Frontend Setup

- [x] Initialize Vite + React + TypeScript project in [`client/`](client/) directory
- [x] Create [`client/src/types.ts`](client/src/types.ts) with Todo interface
- [x] Create [`client/src/App.tsx`](client/src/App.tsx) with main component structure
- [x] Implement todo list display in [`App.tsx`](client/src/App.tsx)
- [x] Implement add todo form in [`App.tsx`](client/src/App.tsx)
- [x] Implement edit todo functionality in [`App.tsx`](client/src/App.tsx)
- [x] Implement delete todo functionality in [`App.tsx`](client/src/App.tsx)
- [x] Implement toggle complete functionality in [`App.tsx`](client/src/App.tsx)
- [x] Add minimal CSS styling in [`App.tsx`](client/src/App.tsx)
- [x] Configure Vite proxy for development API calls in [`client/vite.config.ts`](client/vite.config.ts)

### Phase 3: Configuration Files

- [ ] Update [`.gitignore`](.gitignore) to exclude node_modules, dist, __pycache__, *.db, etc.
- [ ] Create [`client/package.json`](client/package.json) with dependencies and scripts
- [ ] Create [`client/tsconfig.json`](client/tsconfig.json) for TypeScript configuration
- [ ] Create [`client/index.html`](client/index.html) as the HTML entry point

### Phase 4: Containerization

- [ ] Write [`Containerfile`](Containerfile) with multi-stage build (Node.js + Python)
- [ ] Create [`compose.yaml`](compose.yaml) with service configuration
- [ ] Ensure Containerfile copies frontend build to static directory
- [ ] Ensure Containerfile sets correct working directory and command

### Phase 5: Documentation & Testing

- [ ] Update [`README.md`](README.md) with setup instructions
- [ ] Add local development instructions to README
- [ ] Add container build instructions to README
- [ ] Add podman-compose instructions to README
- [ ] Test local development workflow (backend + frontend separately)
- [ ] Test container build with podman
- [ ] Test deployment with compose

## Detailed Implementation Guide

### Backend Implementation Details

#### Python Environment Setup with uv

```bash
cd server
uv venv              # Create virtual environment
source .venv/bin/activate  # Activate (Unix/macOS)
# or .venv\Scripts\activate (Windows)

uv init              # Initialize project (creates pyproject.toml)
uv add fastapi uvicorn[standard] pydantic aiosqlite ruff
uv sync              # Install all dependencies
```

#### server/pyproject.toml (created by uv init)
```toml
[project]
name = "fastapi-react-server"
version = "0.1.0"
requires-python = ">=3.14"
dependencies = [
    "fastapi>=0.104.1",
    "uvicorn[standard]>=0.24.0",
    "pydantic>=2.5.0",
    "aiosqlite>=0.19.0",
]

[project.optional-dependencies]
dev = [
    "ruff>=0.1.0",
]

[tool.ruff]
line-length = 100
target-version = "py314"

[tool.ruff.lint]
select = ["E", "F", "I", "UP", "B", "SIM"]
ignore = []

[tool.ruff.format]
quote-style = "double"
indent-style = "space"
```

#### server/main.py - Key Components (Typed & Async)

1. **Database Setup**
   - Import `aiosqlite` for async SQLite operations
   - Create `async def init_db()` function to create todos table
   - Create async context manager for database connections
   - Use proper type hints throughout

2. **Pydantic Models** (Fully Typed)
   - `TodoCreate(BaseModel)` with `title: str`
   - `TodoUpdate(BaseModel)` with `title: str | None`, `completed: bool | None`
   - `Todo(BaseModel)` with full type annotations

3. **API Endpoints** (All Async)
   - Use `async def` for all endpoint handlers
   - Use `@app.get`, `@app.post`, `@app.put`, `@app.delete` decorators
   - Include proper type hints: `-> list[Todo]`, `-> Todo`, etc.
   - Use proper error handling with HTTPException
   - Use `async with` for database connections

4. **CORS Middleware**
   ```python
   from fastapi.middleware.cors import CORSMiddleware
   
   app.add_middleware(
       CORSMiddleware,
       allow_origins=["http://localhost:5173"],  # Vite dev server
       allow_credentials=True,
       allow_methods=["*"],
       allow_headers=["*"],
   )
   ```

5. **Static File Serving**
   ```python
   from fastapi.staticfiles import StaticFiles
   from fastapi.responses import FileResponse
   from pathlib import Path
   
   static_dir: Path = Path(__file__).parent.parent / "static"
   if static_dir.exists():
       # Serve static files in production
       pass
   ```

6. **Code Quality**
   - Run `ruff check .` to check for linting issues
   - Run `ruff format .` to format code
   - All code should be fully typed with no `Any` types
   - Use modern Python 3.14+ syntax (e.g., `list[str]` instead of `List[str]`)

### Frontend Implementation Details

#### Vite Setup
```bash
cd client
npm create vite@latest . -- --template react-ts
```

#### client/src/types.ts
```typescript
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface TodoCreate {
  title: string;
}

export interface TodoUpdate {
  title?: string;
  completed?: boolean;
}
```

#### client/src/App.tsx - Key Features

1. **State Management**
   - `useState<Todo[]>` for todos list
   - `useState<string>` for new todo input
   - `useState<number | null>` for editing todo ID

2. **API Functions**
   - `fetchTodos()` - GET request
   - `createTodo()` - POST request
   - `updateTodo()` - PUT request
   - `deleteTodo()` - DELETE request

3. **UI Components**
   - Input form for new todos
   - List of todos with checkboxes
   - Edit button/inline editing
   - Delete button
   - Minimal CSS for basic layout

4. **useEffect Hook**
   - Fetch todos on component mount

#### client/vite.config.ts
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  }
})
```

### Containerfile Structure

```dockerfile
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
```

### compose.yaml Structure

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Containerfile
    ports:
      - "8000:8000"
    volumes:
      - ./server/todos.db:/app/server/todos.db
    restart: unless-stopped
```

### .gitignore Updates

```
# Python
__pycache__/
*.py[cod]
*.so
.Python
env/
venv/
.venv/
uv.lock

# Database
*.db
*.sqlite
*.sqlite3

# Node
node_modules/
dist/
build/

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db
```

## Testing Checklist

### Local Development Testing
- [ ] Backend runs on port 8000
- [ ] Frontend runs on port 5173
- [ ] API calls work through Vite proxy
- [ ] CRUD operations work correctly
- [ ] Database persists between backend restarts

### Container Testing
- [ ] Container builds successfully
- [ ] Container runs without errors
- [ ] App accessible at http://localhost:8000
- [ ] Static files served correctly
- [ ] API endpoints work
- [ ] Database persists (via volume mount)

### Functionality Testing
- [ ] Can create new todos
- [ ] Can mark todos as complete/incomplete
- [ ] Can edit todo titles
- [ ] Can delete todos
- [ ] UI updates immediately after operations
- [ ] Page reload preserves data

## Success Criteria

✅ Single repository with clear separation of frontend/backend
✅ FastAPI backend with SQLite database
✅ React + TypeScript frontend with Vite
✅ Full CRUD functionality for todos
✅ Single container deployment
✅ Podman compose support
✅ Minimal but functional CSS
✅ Clear documentation for setup and deployment
✅ Python code uses uv for dependency management
✅ Fully typed Python code with type hints
✅ Async/await used throughout FastAPI endpoints
✅ Code quality enforced with ruff (check + format)

## Estimated Implementation Time

- Backend: 1-2 hours
- Frontend: 1-2 hours  
- Containerization: 30 minutes
- Testing & Documentation: 30 minutes
- **Total: 3-5 hours**

## Notes

- Keep it simple - this is a demo project
- Focus on functionality over aesthetics
- Ensure clear documentation for future reference
- Test both local development and containerized deployment
- Use `uv` for all Python dependency management (not pip)
- All Python code must be fully typed with type hints
- All FastAPI endpoints must use async/await
- Run `ruff check` and `ruff format` before committing
- Use Python 3.14+ syntax features (e.g., `list[T]` instead of `List[T]`)
