import { useState } from "react";
import type { Todo, TodoCreate, TodoUpdate } from "./types";
import { useFetchTodos } from "./hooks/useFetchTodos";
import "./App.css";

function App() {
  const { todos, setTodos, loading, error } = useFetchTodos();
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");

  // Create new todo
  const createTodo = async () => {
    if (!newTodoTitle.trim()) return;

    try {
      const todoData: TodoCreate = { title: newTodoTitle.trim() };
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(todoData),
      });
      const newTodo = await response.json();
      setTodos([newTodo, ...todos]);
      setNewTodoTitle("");
    } catch (error) {
      console.error("Error creating todo:", error);
    }
  };

  // Update todo
  const updateTodo = async (id: number, updates: TodoUpdate) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const updatedTodo = await response.json();
      setTodos(todos.map((todo) => (todo.id === id ? updatedTodo : todo)));
    } catch (error) {
      console.error("Error updating todo:", error);
    }
  };

  // Delete todo
  const deleteTodo = async (id: number) => {
    try {
      await fetch(`/api/todos/${id}`, { method: "DELETE" });
      setTodos(todos.filter((todo) => todo.id !== id));
    } catch (error) {
      console.error("Error deleting todo:", error);
    }
  };

  // Toggle complete status
  const toggleComplete = (id: number, completed: boolean) => {
    updateTodo(id, { completed: !completed });
  };

  // Start editing
  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  // Save edit
  const saveEdit = (id: number) => {
    if (editTitle.trim()) {
      updateTodo(id, { title: editTitle.trim() });
    }
    setEditingId(null);
    setEditTitle("");
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
  };

  return (
    <div className="app-container">
      <h1>Todo List</h1>

      {/* Add new todo */}
      <div className="todo-form">
        <input
          type="text"
          value={newTodoTitle}
          onChange={(e) => setNewTodoTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && createTodo()}
          placeholder="Enter new todo..."
          className="input-text input-new-todo"
        />
        <button onClick={createTodo} className="btn btn-primary">
          Add
        </button>
      </div>

      {/* Todo list */}
      <div className="todo-list">
        {loading && <p className="loading-message">Loading todos...</p>}
        {error && (
          <p className="error-message">Error: {error.message}</p>
        )}
        {!loading && todos.length === 0 ? (
          <p className="empty-state">No todos yet. Add one above!</p>
        ) : (
          todos.map((todo) => (
            <div key={todo.id} className="todo-item">
              {/* Checkbox */}
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleComplete(todo.id, todo.completed)}
                className="todo-checkbox"
              />

              {/* Title (editable or display) */}
              {editingId === todo.id ? (
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveEdit(todo.id);
                    if (e.key === "Escape") cancelEdit();
                  }}
                  className="input-text input-edit-todo"
                  autoFocus
                />
              ) : (
                <span
                  className={
                    todo.completed
                      ? "todo-title todo-title-completed"
                      : "todo-title"
                  }
                >
                  {todo.title}
                </span>
              )}

              {/* Action buttons */}
              <div className="todo-actions">
                {editingId === todo.id ? (
                  <>
                    <button
                      onClick={() => saveEdit(todo.id)}
                      className="btn btn-success btn-small"
                    >
                      Save
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="btn btn-secondary btn-small"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => startEdit(todo)}
                      className="btn btn-secondary btn-small"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="btn btn-danger btn-small"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
