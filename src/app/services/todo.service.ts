import { Injectable, computed, signal } from '@angular/core';
import { Todo, TodoStats } from '../models/todo.model';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private nextId = 3;

  private readonly todosState = signal<readonly Todo[]>([
    { id: 1, description: 'Build a project', completed: false },
    { id: 2, description: 'Learn React', completed: true },
  ]);

  readonly todos = this.todosState.asReadonly();
  readonly activeTodos = computed(() => this.todos().filter((todo) => !todo.completed));
  readonly completedTodos = computed(() => this.todos().filter((todo) => todo.completed));

  readonly stats = computed<TodoStats>(() => {
    const total = this.todos().length;
    const completed = this.completedTodos().length;
    return { total, completed, pending: total - completed };
  });

  readonly progress = computed(() => {
    const { total, completed } = this.stats();
    return total === 0 ? 0 : Math.round((completed / total) * 100);
  });

  add(description: string): void {
    const text = description.trim();
    if (!text) return;

    this.todosState.update((todos) => [
      ...todos,
      { id: this.nextId++, description: text, completed: false },
    ]);
  }

  toggle(id: number): void {
    this.todosState.update((todos) =>
      todos.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)),
    );
  }

  remove(id: number): void {
    this.todosState.update((todos) => todos.filter((todo) => todo.id !== id));
  }
}
