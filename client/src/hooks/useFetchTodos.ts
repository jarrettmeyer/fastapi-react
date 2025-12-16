import { useEffect, useState } from "react";
import type { Todo } from "../types";

export function useFetchTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/todos");
        const data = await response.json();
        setTodos(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Failed to fetch todos"));
        console.error("Error fetching todos:", err);
      } finally {
        setLoading(false);
      }
    };

    void fetchTodos();
  }, []);

  return { todos, setTodos, loading, error };
}
