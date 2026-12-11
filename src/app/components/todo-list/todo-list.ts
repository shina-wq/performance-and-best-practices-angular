import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Todo } from '../../models/todo.model';

@Component({
  selector: 'app-todo-list',
  templateUrl: './todo-list.html',
  styleUrl: './todo-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodoList {
  readonly heading = input.required<string>();
  readonly todos = input.required<readonly Todo[]>();
  readonly emptyMessage = input('');

  readonly toggle = output<number>();
  readonly remove = output<number>();
}
