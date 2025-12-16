import { useEffect, useState } from "react";
import type {
  TodoResponse,
  CreateTodoRequest,
  UpdateTodoRequest,
} from "../types";

/**
 * Return type for the useTodos hook
 */
interface UseTodosReturn {
  /** Array of todo items */
  todos: TodoResponse[];
  /** Whether initial data fetch is in progress */
  loading: boolean;
  /** Error from initial fetch, if any */
  error: Error | null;
  /** Create a new todo item */
  createTodo: (title: string) => Promise<void>;
  /** Update an existing todo item */
  updateTodo: (id: number, updates: UpdateTodoRequest) => Promise<void>;
  /** Delete a todo item */
  deleteTodo: (id: number) => Promise<void>;
  /** Toggle the completion status of a todo item */
  toggleComplete: (id: number, currentCompleted: boolean) => Promise<void>;
}

/**
 * Custom hook for managing todo CRUD operations and state.
 *
 * This hook consolidates all todo-related functionality including initial data fetching,
 * creating, reading, updating, and deleting todos. It provides a clean interface for
 * components to interact with the todo API.
 *
 * @returns {UseTodosReturn} An object containing:
 *   - `todos`: Array of todo items
 *   - `loading`: Whether initial data fetch is in progress
 *   - `error`: Error from initial fetch, if any
 *   - `createTodo`: Function to create a new todo
 *   - `updateTodo`: Function to update an existing todo
 *   - `deleteTodo`: Function to delete a todo
 *   - `toggleComplete`: Function to toggle todo completion status
 *
 * @example
 * ```tsx
 * function TodoList() {
 *   const { todos, loading, error, createTodo, deleteTodo } = useTodos();
 *
 *   const handleCreate = async (title: string) => {
 *     try {
 *       await createTodo(title);
 *     } catch (err) {
 *       alert("Failed to create todo");
 *     }
 *   };
 *
 *   if (loading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *
 *   return (
 *     <ul>
 *       {todos.map(todo => (
 *         <li key={todo.id}>{todo.title}</li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
export function useTodos(): UseTodosReturn {
  const [todos, setTodos] = useState<TodoResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  /**
   * Fetch all todos on component mount
   */
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/todos");

        if (!response.ok) {
          throw new Error(`Failed to fetch todos: ${response.status}`);
        }

        const data = await response.json();
        setTodos(data);
        setError(null);
      } catch (err) {
        const error =
          err instanceof Error ? err : new Error("Failed to fetch todos");
        setError(error);
        console.error("Error fetching todos:", err);
      } finally {
        setLoading(false);
      }
    };

    void fetchTodos();
  }, []);

  /**
   * Creates a new todo item.
   *
   * @param {string} title - The title of the todo (will be trimmed)
   * @returns {Promise<void>} Promise that resolves when todo is created
   * @throws {Error} If title is empty after trimming or API request fails
   *
   * @example
   * ```tsx
   * const { createTodo } = useTodos();
   *
   * try {
   *   await createTodo("Buy groceries");
   * } catch (error) {
   *   console.error("Failed to create todo:", error);
   * }
   * ```
   */
  const createTodo = async (title: string): Promise<void> => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      throw new Error("Title cannot be empty");
    }

    try {
      const todoData: CreateTodoRequest = { title: trimmedTitle };
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(todoData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          typeof errorData.detail === "string"
            ? errorData.detail
            : `Failed to create todo: ${response.status}`
        );
      }

      const newTodo = await response.json();
      setTodos((prevTodos) => [newTodo, ...prevTodos]);
    } catch (err) {
      console.error("Error creating todo:", err);
      throw err;
    }
  };

  /**
   * Updates an existing todo item.
   *
   * @param {number} id - The ID of the todo to update
   * @param {UpdateTodoRequest} updates - Fields to update (title and/or completed)
   * @returns {Promise<void>} Promise that resolves when todo is updated
   * @throws {Error} If no fields provided or API request fails
   *
   * @example
   * ```tsx
   * const { updateTodo } = useTodos();
   *
   * try {
   *   // Update title
   *   await updateTodo(1, { title: "Buy organic groceries" });
   *
   *   // Update completion status
   *   await updateTodo(1, { completed: true });
   *
   *   // Update both
   *   await updateTodo(1, { title: "New title", completed: true });
   * } catch (error) {
   *   console.error("Failed to update todo:", error);
   * }
   * ```
   */
  const updateTodo = async (
    id: number,
    updates: UpdateTodoRequest
  ): Promise<void> => {
    if (!updates.title && updates.completed === undefined) {
      throw new Error("No fields to update");
    }

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          typeof errorData.detail === "string"
            ? errorData.detail
            : `Failed to update todo: ${response.status}`
        );
      }

      const updatedTodo = await response.json();
      setTodos((prevTodos) =>
        prevTodos.map((todo) => (todo.id === id ? updatedTodo : todo))
      );
    } catch (err) {
      console.error("Error updating todo:", err);
      throw err;
    }
  };

  /**
   * Deletes a todo item.
   *
   * @param {number} id - The ID of the todo to delete
   * @returns {Promise<void>} Promise that resolves when todo is deleted
   * @throws {Error} If API request fails
   *
   * @example
   * ```tsx
   * const { deleteTodo } = useTodos();
   *
   * try {
   *   await deleteTodo(1);
   * } catch (error) {
   *   console.error("Failed to delete todo:", error);
   * }
   * ```
   */
  const deleteTodo = async (id: number): Promise<void> => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          typeof errorData.detail === "string"
            ? errorData.detail
            : `Failed to delete todo: ${response.status}`
        );
      }

      setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id));
    } catch (err) {
      console.error("Error deleting todo:", err);
      throw err;
    }
  };

  /**
   * Toggles the completion status of a todo item.
   *
   * @param {number} id - The ID of the todo to toggle
   * @param {boolean} currentCompleted - The current completion status
   * @returns {Promise<void>} Promise that resolves when status is toggled
   * @throws {Error} If API request fails
   *
   * @example
   * ```tsx
   * const { todos, toggleComplete } = useTodos();
   *
   * const handleCheckbox = async (todo: TodoResponse) => {
   *   try {
   *     await toggleComplete(todo.id, todo.completed);
   *   } catch (error) {
   *     console.error("Failed to toggle todo:", error);
   *   }
   * };
   * ```
   */
  const toggleComplete = async (
    id: number,
    currentCompleted: boolean
  ): Promise<void> => {
    await updateTodo(id, { completed: !currentCompleted });
  };

  return {
    todos,
    loading,
    error,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleComplete,
  };
}
