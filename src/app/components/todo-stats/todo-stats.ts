import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TodoStats as Stats } from '../../models/todo.model';

@Component({
  selector: 'app-todo-stats',
  templateUrl: './todo-stats.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodoStats {
  readonly stats = input.required<Stats>();
  readonly progress = input.required<number>();
}
