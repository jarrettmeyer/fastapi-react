from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from pathlib import Path

import aiosqlite
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field, field_validator

# Database configuration
DB_PATH = Path(__file__).parent / "todos.db"


# Pydantic models
class CreateTodoRequest(BaseModel):
    title: str = Field(..., min_length=1)

    @field_validator("title")
    @classmethod
    def title_required(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Title cannot be empty or whitespace-only")
        return v.strip()


class UpdateTodoRequest(BaseModel):
    title: str | None = Field(None, min_length=1)
    completed: bool | None = None

    @field_validator("title")
    @classmethod
    def title_required(cls, v: str | None) -> str | None:
        if v is not None and not v.strip():
            raise ValueError("Title cannot be empty or whitespace-only")
        return v.strip() if v is not None else None


class TodoResponse(BaseModel):
    id: int
    title: str
    completed: bool
    created_at: str
    updated_at: str


# Database functions
async def init_db() -> None:
    """Initialize database and create todos table"""
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS todos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                completed INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)
        await db.commit()


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Lifespan context manager for startup and shutdown events"""
    # Startup: Initialize database
    await init_db()
    yield
    # Shutdown: Nothing to clean up


# Initialize FastAPI app
app = FastAPI(title="FastAPI + React Todo App", lifespan=lifespan)

# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# API Endpoints
@app.get("/api/health")
async def health_check() -> dict[str, str]:
    """Health check endpoint"""
    return {"status": "ok"}


@app.get("/api/todos", response_model=list[TodoResponse])
async def get_todos() -> list[TodoResponse]:
    """Get all todos"""
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            "SELECT id, title, completed, created_at, updated_at "
            "FROM todos ORDER BY created_at DESC"
        )
        rows = await cursor.fetchall()
        return [
            TodoResponse(
                id=row["id"],
                title=row["title"],
                completed=bool(row["completed"]),
                created_at=row["created_at"],
                updated_at=row["updated_at"],
            )
            for row in rows
        ]


@app.post("/api/todos", response_model=TodoResponse, status_code=201)
async def create_todo(model: CreateTodoRequest) -> TodoResponse:
    """Create a new todo"""
    now = datetime.now(UTC).isoformat()

    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute(
            "INSERT INTO todos (title, completed, created_at, updated_at) VALUES (?, 0, ?, ?)",
            (model.title, now, now),
        )
        await db.commit()
        todo_id = cursor.lastrowid

        # Fetch the created todo
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            "SELECT id, title, completed, created_at, updated_at FROM todos WHERE id = ?",
            (todo_id,),
        )
        row = await cursor.fetchone()

        if not row:
            raise HTTPException(status_code=500, detail="Failed to create todo")

        return TodoResponse(
            id=row["id"],
            title=row["title"],
            completed=bool(row["completed"]),
            created_at=row["created_at"],
            updated_at=row["updated_at"],
        )


@app.put("/api/todos/{todo_id}", response_model=TodoResponse)
async def update_todo(todo_id: int, model: UpdateTodoRequest) -> TodoResponse:
    """Update a todo"""
    async with aiosqlite.connect(DB_PATH) as db:
        # Check if todo exists
        cursor = await db.execute("SELECT id FROM todos WHERE id = ?", (todo_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Todo not found")

        # Build update query dynamically
        updates: list[str] = []
        params: list[str | int] = []

        if model.title is not None:
            updates.append("title = ?")
            params.append(model.title)

        if model.completed is not None:
            updates.append("completed = ?")
            params.append(1 if model.completed else 0)

        if not updates:
            raise HTTPException(status_code=400, detail="No fields to update")

        # Always update the updated_at timestamp
        updates.append("updated_at = ?")
        now = datetime.now(UTC).isoformat()
        params.append(now)
        params.append(todo_id)

        query = f"UPDATE todos SET {', '.join(updates)} WHERE id = ?"
        await db.execute(query, params)
        await db.commit()

        # Fetch the updated todo
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            "SELECT id, title, completed, created_at, updated_at FROM todos WHERE id = ?",
            (todo_id,),
        )
        row = await cursor.fetchone()

        if not row:
            raise HTTPException(status_code=500, detail="Failed to fetch updated todo")

        return TodoResponse(
            id=row["id"],
            title=row["title"],
            completed=bool(row["completed"]),
            created_at=row["created_at"],
            updated_at=row["updated_at"],
        )


@app.delete("/api/todos/{todo_id}")
async def delete_todo(todo_id: int) -> dict[str, str]:
    """Delete a todo"""
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute("SELECT id FROM todos WHERE id = ?", (todo_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Todo not found")

        await db.execute("DELETE FROM todos WHERE id = ?", (todo_id,))
        await db.commit()
        return {"message": "Todo deleted successfully"}


# Serve static files for production
# Check if static directory exists (only in production container)
static_dir = Path(__file__).parent.parent / "static"
if static_dir.exists():

    @app.get("/{full_path:path}")
    async def serve_static(full_path: str) -> FileResponse:
        """Serve static files and handle React Router"""
        file_path = static_dir / full_path

        # If file exists, serve it
        if file_path.is_file():
            return FileResponse(file_path)

        # Otherwise, serve index.html for React Router
        index_path = static_dir / "index.html"
        if index_path.is_file():
            return FileResponse(index_path)

        raise HTTPException(status_code=404, detail="Not found")
