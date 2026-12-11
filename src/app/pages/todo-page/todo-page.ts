import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TodoService } from '../../services/todo.service';
import { TodoInput } from '../../components/todo-input/todo-input';
import { TodoStats } from '../../components/todo-stats/todo-stats';
import { TodoList } from '../../components/todo-list/todo-list';

@Component({
  selector: 'app-todo-page',
  imports: [TodoInput, TodoStats, TodoList],
  templateUrl: './todo-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodoPage {
  protected readonly todoService = inject(TodoService);
}
