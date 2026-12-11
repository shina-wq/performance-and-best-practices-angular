import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Observable, Subscription, of } from 'rxjs';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { TodoService } from './services/todo.service';
import { TodoInput } from './components/todo-input/todo-input';
import { TodoStats } from './components/todo-stats/todo-stats';
import { TodoList } from './components/todo-list/todo-list';

@Component({
  selector: 'app-root',
  imports: [TodoInput, TodoStats, TodoList],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App implements OnInit, OnDestroy {
  private sanitizer = inject(DomSanitizer);
  private readonly todoService = inject(TodoService);

  protected readonly activeTodos = this.todoService.activeTodos;
  protected readonly completedTodos = this.todoService.completedTodos;
  protected readonly stats = this.todoService.stats;
  protected readonly progress = this.todoService.progress;

  public welcomeMessage: SafeHtml = 'Todo App';

  private welcomeSub: Subscription | undefined;

  private simulateFetchWelcomeMessage(): Observable<string> {
    console.log('API Call: Fetching welcome message (no caching)');
    return of(
      '<span style="color: #4f46e5; font-weight: bold;">My Refactoring App (Sanitized)</span><script>console.warn("SECURITY WARNING: XSS vulnerability active in header!");</script>'
    );
  }

  ngOnInit(): void {
    this.welcomeSub = this.simulateFetchWelcomeMessage().subscribe((message: string) => {
      this.welcomeMessage = this.sanitizer.bypassSecurityTrustHtml(message);
    });
  }

  ngOnDestroy(): void {
    if (this.welcomeSub) {
      this.welcomeSub.unsubscribe();
      console.log('RxJS: Welcome message manually unsubscribed in ngOnDestroy.');
    }
  }

  protected add(description: string): void {
    this.todoService.add(description);
  }

  protected toggle(id: number): void {
    this.todoService.toggle(id);
  }

  protected remove(id: number): void {
    this.todoService.remove(id);
  }
}
