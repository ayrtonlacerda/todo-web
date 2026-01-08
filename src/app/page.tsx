'use client';

import { useEffect, useState } from 'react';
import { getTodos, createTodo, updateTodo, deleteTodo, type Todo } from '@/services/api';

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTodos();
  }, []);

  async function loadTodos() {
    try {
      setLoading(true);
      setError(null);
      const data = await getTodos();
      setTodos(data);
    } catch (err) {
      setError('Erro ao carregar tarefas. Verifique se a API está rodando.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddTodo(e: React.FormEvent) {
    e.preventDefault();

    if (!newTodoTitle.trim()) return;

    try {
      const newTodo = await createTodo({ title: newTodoTitle });
      setTodos([...todos, newTodo]);
      setNewTodoTitle('');
    } catch (err) {
      setError('Erro ao adicionar tarefa.');
      console.error(err);
    }
  }

  async function handleToggleTodo(todo: Todo) {
    try {
      const updatedTodo = await updateTodo(todo.id, { completed: !todo.completed });
      setTodos(todos.map(t => t.id === todo.id ? updatedTodo : t));
    } catch (err) {
      setError('Erro ao atualizar tarefa.');
      console.error(err);
    }
  }

  async function handleDeleteTodo(id: string) {
    try {
      await deleteTodo(id);
      setTodos(todos.filter(t => t.id !== id));
    } catch (err) {
      setError('Erro ao excluir tarefa.');
      console.error(err);
    }
  }

  return (
    <main className="container">
      <div className="todo-app">
        <h1 className="title">Lista de Tarefas</h1>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleAddTodo} className="todo-form">
          <input
            type="text"
            value={newTodoTitle}
            onChange={(e) => setNewTodoTitle(e.target.value)}
            placeholder="Adicione uma nova tarefa..."
            className="todo-input"
            disabled={loading}
          />
          <button type="submit" className="btn-add" disabled={loading || !newTodoTitle.trim()}>
            Adicionar
          </button>
        </form>

        {loading ? (
          <div className="loading">Carregando tarefas...</div>
        ) : (
          <div className="todo-list">
            {todos.length === 0 ? (
              <p className="empty-message">Nenhuma tarefa adicionada ainda.</p>
            ) : (
              todos.map((todo) => (
                <div key={todo.id} className="todo-item">
                  <label className="todo-checkbox-label">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => handleToggleTodo(todo)}
                      className="todo-checkbox"
                    />
                    <span className={`todo-title ${todo.completed ? 'completed' : ''}`}>
                      {todo.title}
                    </span>
                  </label>
                  <button
                    onClick={() => handleDeleteTodo(todo.id)}
                    className="btn-delete"
                    aria-label="Excluir tarefa"
                  >
                    Excluir
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
