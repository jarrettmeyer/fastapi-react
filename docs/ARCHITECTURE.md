# FastAPI + React Todo Application Architecture

## Project Overview

This is a demonstration project showing how to integrate FastAPI (Python backend) with React + TypeScript (frontend) in a single repository and deploy as a containerized application using Podman.

## Architecture Diagram

```mermaid
graph TB
    subgraph Container["Single Container"]
        subgraph Backend["FastAPI Backend :8000"]
            API[API Endpoints]
            DB[(SQLite DB)]
            API --> DB
        end
        
        subgraph Frontend["Static React Build"]
            UI[React UI]
        end
        
        FastAPI[FastAPI Server] --> API
        FastAPI --> UI
    end
    
    Client[Web Browser] --> FastAPI
```

## Technology Stack

### Backend
- **Framework**: FastAPI
- **Database**: SQLite (single file: `todos.db`)
- **Python Version**: 3.14+
- **Key Dependencies**:
  - `fastapi` - Web framework
  - `uvicorn` - ASGI server
  - `pydantic` - Data validation
  - No ORM needed (direct SQLite3)

### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Minimal inline/basic CSS
- **Key Dependencies**:
  - `react` & `react-dom`
  - `typescript`
  - `vite`

### Deployment
- **Container**: Single container built with Podman
- **Orchestration**: podman-compose
- **Port**: 8000 (external) → 8000 (container)

## Project Structure

```
fastapi-react/
├── client/                      # React frontend
│   ├── src/
│   │   ├── App.tsx             # Main application component
│   │   ├── main.tsx            # React entry point
│   │   ├── types.ts            # TypeScript interfaces
│   │   └── vite-env.d.ts       # Vite type definitions
│   ├── index.html              # HTML entry point
│   ├── package.json            # Node dependencies
│   ├── tsconfig.json           # TypeScript config
│   └── vite.config.ts          # Vite build config
│
├── server/                      # FastAPI backend
│   ├── main.py                 # Single-file API (all endpoints + DB logic)
│   ├── requirements.txt        # Python dependencies
│   └── todos.db               # SQLite database (created at runtime)
│
├── docs/                        # Documentation
│   ├── ARCHITECTURE.md         # This file
│   └── IMPLEMENTATION_PLAN.md  # Implementation guide
│
├── Containerfile               # Multi-stage container build
├── compose.yaml                # Podman compose config
├── .gitignore                  # Ignore node_modules, dist, *.db, etc.
└── README.md                   # Setup instructions
```

## Data Model

### Todo Item Schema

```python
{
    "id": int,              # Auto-increment primary key
    "title": str,           # Todo item text (required, max 200 chars)
    "completed": bool,      # Completion status (default: False)
    "created_at": str,      # ISO 8601 timestamp
    "updated_at": str       # ISO 8601 timestamp
}
```

### SQLite Table

```sql
CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    completed INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
```

## API Endpoints

All endpoints under `/api` prefix:

| Method | Endpoint          | Description     | Request Body                         | Response            |
| ------ | ----------------- | --------------- | ------------------------------------ | ------------------- |
| GET    | `/api/todos`      | Get all todos   | -                                    | `Todo[]`            |
| POST   | `/api/todos`      | Create new todo | `{title: string}`                    | `Todo`              |
| PUT    | `/api/todos/{id}` | Update todo     | `{title?: string, completed?: bool}` | `Todo`              |
| DELETE | `/api/todos/{id}` | Delete todo     | -                                    | `{message: string}` |
| GET    | `/api/health`     | Health check    | -                                    | `{status: string}`  |

## Container Strategy

### Multi-Stage Build

1. **Stage 1: Build Frontend**
   - Use Node.js image
   - Install dependencies
   - Build React app to static files
   - Output: `client/dist/` directory

2. **Stage 2: Production Runtime**
   - Use Python slim image
   - Copy backend code
   - Copy built frontend from Stage 1
   - Install Python dependencies
   - Configure FastAPI to serve static files

### Static File Serving

FastAPI will serve the React build:
- React static files mounted at `/` 
- API endpoints at `/api/*`
- React Router handled by serving `index.html` for unknown routes

### Container Configuration

```dockerfile
# Build React app
FROM node:24-alpine AS frontend-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Production image
FROM python:3.14-slim
WORKDIR /app
COPY server/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY server/ ./server/
COPY --from=frontend-builder /app/client/dist ./static
EXPOSE 8000
CMD ["uvicorn", "server.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

## Development vs Production

### Development Mode
- **Backend**: Run `uvicorn server.main:app --reload` (port 8000)
- **Frontend**: Run `npm run dev` in `client/` (port 5173)
- Frontend proxies API requests to backend via Vite config

### Production Mode
- Single container serves everything
- React build served as static files by FastAPI
- Single port (8000) for entire application

## Build & Deployment Process

### Local Development

```bash
# Terminal 1 - Backend
cd server
pip install -r requirements.txt
uvicorn main:app --reload

# Terminal 2 - Frontend
cd client
npm install
npm run dev
```

### Container Build

```bash
# Build with Podman
podman build -t fastapi-react-todo .
```

### Deploy with Compose

```bash
# Using podman-compose
podman-compose up
```

Access application at: `http://localhost:8000`

## Key Design Decisions

1. **Single-file FastAPI**: Keeps backend simple for demo purposes
2. **SQLite**: Lightweight, no external database service needed
3. **No state management library**: React `useState` sufficient for this scope
4. **Minimal CSS**: Focus on functionality, not aesthetics
5. **TypeScript**: Provides type safety and better DX
6. **Multi-stage build**: Reduces final image size, separates build/runtime concerns
7. **Static file serving**: Simplifies deployment (single container, single port)

## Security Considerations

⚠️ **This is a demo project. Production use would require:**
- Authentication/authorization
- Input validation and sanitization
- CORS configuration
- Rate limiting
- HTTPS/TLS
- Database connection pooling
- Error handling improvements
- Logging and monitoring

## Next Steps for Implementation

1. Initialize React app with Vite + TypeScript
2. Create FastAPI backend with SQLite integration
3. Implement CRUD operations
4. Create React UI components
5. Configure Vite proxy for development
6. Write Containerfile with multi-stage build
7. Create compose.yaml
8. Update .gitignore
9. Document setup in README.md
10. Test local development workflow
11. Test container build and deployment
