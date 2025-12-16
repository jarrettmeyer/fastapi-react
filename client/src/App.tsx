import { useEffect, useState } from "react";
import type { Todo, TodoCreate, TodoUpdate } from "./types";

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");

  // Fetch all todos
  const fetchTodos = async () => {
    try {
      const response = await fetch("/api/todos");
      const data = await response.json();
      setTodos(data);
    } catch (error) {
      console.error("Error fetching todos:", error);
    }
  };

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

  // Fetch todos on mount
  useEffect(() => {
    void fetchTodos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto", padding: "20px" }}>
      <h1>Todo List</h1>

      {/* Add new todo */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          value={newTodoTitle}
          onChange={(e) => setNewTodoTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && createTodo()}
          placeholder="Enter new todo..."
          style={{
            padding: "8px",
            width: "70%",
            marginRight: "10px",
            fontSize: "14px",
          }}
        />
        <button
          onClick={createTodo}
          style={{
            padding: "8px 16px",
            fontSize: "14px",
            cursor: "pointer",
          }}
        >
          Add
        </button>
      </div>

      {/* Todo list */}
      <div>
        {todos.length === 0 ? (
          <p style={{ color: "#666" }}>No todos yet. Add one above!</p>
        ) : (
          todos.map((todo) => (
            <div
              key={todo.id}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px",
                marginBottom: "8px",
                border: "1px solid #ddd",
                borderRadius: "4px",
              }}
            >
              {/* Checkbox */}
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleComplete(todo.id, todo.completed)}
                style={{ marginRight: "10px", cursor: "pointer" }}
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
                  style={{
                    flex: 1,
                    padding: "4px",
                    fontSize: "14px",
                    marginRight: "10px",
                  }}
                  autoFocus
                />
              ) : (
                <span
                  style={{
                    flex: 1,
                    textDecoration: todo.completed ? "line-through" : "none",
                    color: todo.completed ? "#999" : "#000",
                  }}
                >
                  {todo.title}
                </span>
              )}

              {/* Action buttons */}
              {editingId === todo.id ? (
                <>
                  <button
                    onClick={() => saveEdit(todo.id)}
                    style={{
                      padding: "4px 8px",
                      marginRight: "4px",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    Save
                  </button>
                  <button
                    onClick={cancelEdit}
                    style={{
                      padding: "4px 8px",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => startEdit(todo)}
                    style={{
                      padding: "4px 8px",
                      marginRight: "4px",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    style={{
                      padding: "4px 8px",
                      fontSize: "12px",
                      cursor: "pointer",
                      backgroundColor: "#ff4444",
                      color: "white",
                      border: "none",
                      borderRadius: "3px",
                    }}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
