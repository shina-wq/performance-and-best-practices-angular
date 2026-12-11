import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Observable, Subscription, of } from 'rxjs';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App implements OnInit, OnDestroy {
  private sanitizer = inject(DomSanitizer);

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
}
