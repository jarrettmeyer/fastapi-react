import { useState } from "react";
import type { TodoResponse } from "./types";
import { useTodos } from "./hooks/useTodos";
import "./App.css";

function App() {
  const { todos, loading, error, createTodo, updateTodo, deleteTodo, toggleComplete } = useTodos();
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");

  // Create new todo
  const handleCreateTodo = async () => {
    if (!newTodoTitle.trim()) return;

    try {
      await createTodo(newTodoTitle);
      setNewTodoTitle("");
    } catch (error) {
      console.error("Error creating todo:", error);
    }
  };

  // Start editing
  const startEdit = (todo: TodoResponse) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  // Save edit
  const saveEdit = async (id: number) => {
    if (!editTitle.trim()) {
      setEditingId(null);
      setEditTitle("");
      return;
    }

    try {
      await updateTodo(id, { title: editTitle.trim() });
      setEditingId(null);
      setEditTitle("");
    } catch (error) {
      console.error("Error updating todo:", error);
    }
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
          onKeyDown={(e) => e.key === "Enter" && handleCreateTodo()}
          placeholder="Enter new todo..."
          className="input-text input-new-todo"
        />
        <button onClick={handleCreateTodo} className="btn btn-primary">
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
                onChange={async () => {
                  try {
                    await toggleComplete(todo.id, todo.completed);
                  } catch (error) {
                    console.error("Error toggling todo:", error);
                  }
                }}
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
                      onClick={async () => {
                        try {
                          await deleteTodo(todo.id);
                        } catch (error) {
                          console.error("Error deleting todo:", error);
                        }
                      }}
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
