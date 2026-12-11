import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TodoList } from './todo-list';

describe('TodoList', () => {
  let fixture: ComponentFixture<TodoList>;
  let element: HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(TodoList);
    fixture.componentRef.setInput('heading', 'Active');
    fixture.componentRef.setInput('emptyMessage', 'All caught up!');
    element = fixture.nativeElement;
  });

  it('renders descriptions as text, not HTML', () => {
    fixture.componentRef.setInput('todos', [
      { id: 1, description: '<img src=x onerror=alert(1)>', completed: false },
    ]);
    fixture.detectChanges();

    expect(element.querySelector('img')).toBeNull();
    expect(element.querySelector('li span')!.textContent).toContain('<img');
  });

  it('shows the empty message when there are no tasks', () => {
    fixture.componentRef.setInput('todos', []);
    fixture.detectChanges();

    expect(element.textContent).toContain('All caught up!');
  });

  it('emits the task id on toggle and delete', () => {
    fixture.componentRef.setInput('todos', [{ id: 7, description: 'Task', completed: false }]);
    fixture.detectChanges();
    const toggled: number[] = [];
    const removed: number[] = [];
    fixture.componentInstance.toggle.subscribe((id) => toggled.push(id));
    fixture.componentInstance.remove.subscribe((id) => removed.push(id));

    element.querySelector<HTMLInputElement>('input[type=checkbox]')!.click();
    element.querySelector<HTMLButtonElement>('button')!.click();

    expect(toggled).toEqual([7]);
    expect(removed).toEqual([7]);
  });
});
