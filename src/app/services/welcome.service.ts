import { Injectable, SecurityContext, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Observable, defer, map, of, shareReplay } from 'rxjs';

const WELCOME_HTML =
  '<span style="color: #4f46e5; font-weight: bold;">My Refactoring App (Sanitized)</span>' +
  '<script>console.warn("SECURITY WARNING: XSS vulnerability active in header!");</script>';

@Injectable({ providedIn: 'root' })
export class WelcomeService {
  private readonly sanitizer = inject(DomSanitizer);

  /** Runs the simulated request once, then replays the cached result to every subscriber. */
  readonly message$: Observable<string> = defer(() => this.fetchWelcomeMessage()).pipe(
    map((html) => this.sanitizer.sanitize(SecurityContext.HTML, html) ?? ''),
    shareReplay(1),
  );

  private fetchWelcomeMessage(): Observable<string> {
    console.log('API Call: Fetching welcome message');
    return of(WELCOME_HTML);
  }
}
