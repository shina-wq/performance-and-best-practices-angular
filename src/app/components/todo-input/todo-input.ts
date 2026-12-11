import { ChangeDetectionStrategy, Component, output, signal } from '@angular/core';

@Component({
  selector: 'app-todo-input',
  templateUrl: './todo-input.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodoInput {
  readonly add = output<string>();

  protected readonly description = signal('');

  protected submit(event: Event): void {
    event.preventDefault();
    const text = this.description().trim();
    if (!text) return;

    this.add.emit(text);
    this.description.set('');
  }
}
