# Performance & Best Practices: Angular To-Do

A legacy, monolithic Angular to-do app, refactored step by step to meet modern Angular
performance, architecture, security and accessibility standards.

## Getting started

```bash
npm ci
npm start        # dev server on http://localhost:4200
npm run build    # production build
npm test         # unit tests
npm run analyze  # production build with source maps + source-map-explorer treemap
```

## Performance report

### Baseline (legacy app)

**Bundle size** (`ng build`, production):

| Chunk     | Raw       | Transfer |
| --------- | --------- | -------- |
| main      | 247.10 kB | 66.45 kB |
| polyfills | 34.59 kB  | 11.33 kB |
| styles    | 12.76 kB  | 2.85 kB  |
| **Total** | **294.45 kB** | **80.64 kB** |

**Change detection** (dev server, `getStats()` calls counted in the console):

| Interaction             | CD cycles | `getStats()` calls     |
| ----------------------- | --------- | ---------------------- |
| Mouse move over the app | 0         | 0                      |
| One keystroke in input  | 1         | 18 (180,000 loop runs) |
| One click (Add/toggle)  | 1         | 18 (180,000 loop runs) |

Moving the mouse does not trigger change detection, because nothing in the app listens for
mouse events. Every keystroke and click does. Each cycle re-runs every template method call:
`getStats()` is called 9 times per pass (dev mode runs a second checking pass), and each call
loops 10,000 times.

**Problems found**

- Default change detection, so every event re-checks the whole component tree.
- Template calls methods (`getStats()`, `getProgressPercentage()`) that recompute on every cycle.
- `*ngFor` with no `trackBy`. `trackByFn` exists but is unused and returns the whole object.
- Untyped (`any`), mutable state (`todos.push`, in-place `completed` flip).
- Manual `subscribe` / `unsubscribe`, and the simulated API call is not cached.
- **XSS:** `bypassSecurityTrustHtml` puts the raw `<script>` from the "API" into the header,
  and user input is rendered with `[innerHTML]`.
- A single monolithic component holds the UI, state, data access and business logic.

**How to profile:** open Chrome DevTools, go to **Performance**, click **Record**, type in the
input and click a checkbox, then stop. Long `Function Call` / `zone` blocks under each event
are the change detection cycles.

### Bundle analysis

`npm run analyze` builds with source maps and opens a
[source-map-explorer](https://github.com/danvk/source-map-explorer) treemap of every chunk.

| Chunk                 | Size     | Contents                                                     |
| --------------------- | -------- | ------------------------------------------------------------ |
| shared (initial)      | 126.0 kB | `@angular/core` 105.1 kB, `rxjs` 18.5 kB, `tslib` 1.9 kB     |
| main (initial)        | 85.5 kB  | `@angular/router` 64.0 kB, `platform-browser` 12.4 kB, `common` 6.8 kB, app 1.4 kB |
| polyfills (initial)   | 33.8 kB  | `zone.js`                                                    |
| `todo-page` (lazy)    | 7.6 kB   | app code: page, components, services                         |

**Findings**

- App code is only about 8.5 kB. Almost all of the bundle is the framework.
- Removing `CommonModule` and `FormsModule` (replaced by built-in control flow and a plain
  `<input>`) saved about 30 kB.
- `@angular/router` is the largest optional cost (64 kB). It pays for lazy loading, which keeps
  the todo page out of the initial bundle.
- **Next opportunity:** `zone.js` (33.8 kB). Every component is already OnPush and driven by
  signals, so the app could switch to `provideZonelessChangeDetection()` and drop the polyfill.
