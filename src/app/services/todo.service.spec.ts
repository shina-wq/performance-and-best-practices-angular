import { TestBed } from '@angular/core/testing';
import { TodoService } from './todo.service';

describe('TodoService', () => {
  let service: TodoService;

  beforeEach(() => {
    service = TestBed.inject(TodoService);
  });

  it('starts with derived stats and progress', () => {
    expect(service.stats()).toEqual({ total: 2, completed: 1, pending: 1 });
    expect(service.progress()).toBe(50);
  });

  it('adds a trimmed task and ignores blank input', () => {
    service.add('  Write tests  ');
    service.add('   ');

    expect(service.todos().length).toBe(3);
    expect(service.todos()[2]).toEqual({ id: 3, description: 'Write tests', completed: false });
  });

  it('toggles a task immutably', () => {
    const before = service.todos();
    service.toggle(1);

    expect(service.todos()).not.toBe(before);
    expect(before[0].completed).toBeFalse();
    expect(service.completedTodos().map((todo) => todo.id)).toEqual([1, 2]);
    expect(service.progress()).toBe(100);
  });

  it('removes a task', () => {
    service.remove(2);

    expect(service.todos().map((todo) => todo.id)).toEqual([1]);
    expect(service.stats()).toEqual({ total: 1, completed: 0, pending: 1 });
  });
});
