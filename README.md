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

## Architecture

```
src/app/
├── app.ts / app.html            Shell: header (welcome message) + <router-outlet>
├── app.routes.ts                Lazy route: '' → TodoPage (loadComponent)
├── models/todo.model.ts         Todo, TodoStats (readonly, typed)
├── services/
│   ├── todo.service.ts          Signal state, computed stats/progress, immutable updates
│   └── welcome.service.ts       Simulated API, cached with shareReplay(1), sanitized
├── pages/todo-page/             Smart page: connects TodoService to the components
└── components/                  Dumb, OnPush, input()/output() only
    ├── todo-input/              Form + label, emits the new task text
    ├── todo-stats/              Counts and an accessible progress bar
    └── todo-list/               @for (…; track todo.id), used for Active and Completed
```

Data flows down through inputs and events flow up through outputs. Only `TodoPage` talks to
the service, so the components stay reusable and easy to test.

## What changed

| Lab task                  | Before                                               | After                                                                 |
| ------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------- |
| Change detection          | Default strategy, one big component                  | `OnPush` on every component                                           |
| List rendering            | `*ngFor` without `trackBy`, `*ngIf` filter in loop   | `@for (…; track todo.id)` over pre-filtered `computed()` lists         |
| State                     | Mutable `any[]`, `push`, in-place flips              | `signal()` + `update()` with new arrays/objects, typed `readonly` model |
| Derived values            | `getStats()` in template, 10k-iteration loop         | `computed()` stats and progress, recalculated only when todos change  |
| RxJS                      | Manual `subscribe` / `unsubscribe` in lifecycle hooks | `async` pipe, no lifecycle hooks                                       |
| API caching               | Request runs on every subscribe                      | `defer()` + `shareReplay(1)`: runs once                               |
| Security                  | `bypassSecurityTrustHtml`, `[innerHTML]` for input   | `DomSanitizer.sanitize()` for the welcome HTML, `{{ }}` for task text |
| Modularity                | One file: UI, state, data, logic                     | Model, 2 services, page, 3 reusable components                        |
| Lazy loading              | None                                                 | Todo page loads through `loadComponent`                               |
| Style guide / a11y        | Inline template and styles, no labels or roles       | Separate files, `inject()`, labels, roles, focus styles               |

## Performance report

### Change detection: before vs after

Same interactions on the dev server. Before: `getStats()` calls counted. After: component
template updates counted with Angular's dev-mode profiler hook (`ng.ɵsetProfiler`).

| Interaction   | Before                                                        | After                                                                                |
| ------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Mouse move    | 0 cycles                                                      | 0 cycles                                                                             |
| One keystroke | Whole app re-checked, 18 `getStats()` calls (180,000 loop runs) | `App`, `TodoPage`, `TodoInput` only. Stats and both lists **skipped**, 0 recalculations |
| Toggle a task | Whole app re-checked, 18 `getStats()` calls (180,000 loop runs) | `TodoInput` **skipped**. Stats recalculated **once**, only the changed views update    |

Moving the mouse never triggered change detection, because nothing in the app listens for
mouse events. The real cost was in keystrokes and clicks. Each cycle re-ran every template
method call: `getStats()` was called 9 times per pass (dev mode runs a second checking pass),
and each call looped 10,000 times. Now typing only touches the input's branch of the tree,
and stats are recalculated only when the todo list itself changes.

### Bundle size: before vs after

| Chunk                | Before (raw / transfer) | After (raw / transfer)  |
| -------------------- | ----------------------- | ----------------------- |
| Initial total        | 294.45 kB / 80.64 kB    | **263.95 kB / 75.54 kB** |
| `todo-page` (lazy)   | —                       | 7.56 kB / 2.37 kB       |

### Bundle analysis

`npm run analyze` builds with source maps and opens a
[source-map-explorer](https://github.com/danvk/source-map-explorer) treemap of every chunk.

| Chunk               | Size     | Contents                                                                           |
| ------------------- | -------- | ---------------------------------------------------------------------------------- |
| shared (initial)    | 126.0 kB | `@angular/core` 105.1 kB, `rxjs` 18.5 kB, `tslib` 1.9 kB                           |
| main (initial)      | 85.5 kB  | `@angular/router` 64.0 kB, `platform-browser` 12.4 kB, `common` 6.8 kB, app 1.4 kB |
| polyfills (initial) | 33.8 kB  | `zone.js`                                                                          |
| `todo-page` (lazy)  | 7.6 kB   | app code: page, components, services                                               |

**Findings**

- App code is only about 8.5 kB. Almost all of the bundle is the framework.
- Removing `CommonModule` and `FormsModule` (replaced by built-in control flow and a plain
  `<input>`) saved about 30 kB.
- `@angular/router` is the largest optional cost (64 kB). It pays for lazy loading, which keeps
  the todo page out of the initial bundle.
- **Next opportunity:** `zone.js` (33.8 kB). Every component is already OnPush and driven by
  signals, so the app could switch to `provideZonelessChangeDetection()` and drop the polyfill.

### Profiler screenshots

Chrome DevTools, **Performance** panel: click **Record**, type in the input and click a
checkbox, then stop.

| Before                                   | After                                  |
| ---------------------------------------- | -------------------------------------- |
| ![Before](docs/profiler-before.png)      | ![After](docs/profiler-after.png)      |

## Security

- **Vulnerability:** the legacy app passed "API" HTML through `bypassSecurityTrustHtml`, so a
  `<script>` reached the DOM. It also rendered user input with `[innerHTML]`, which treats
  user text as HTML.
- **Welcome message:** it is meant to contain markup, so `WelcomeService` runs it through
  `DomSanitizer.sanitize(SecurityContext.HTML, …)`. Scripts, event handlers and inline styles
  are stripped before it reaches the template.
- **Task descriptions:** they never need markup, so they render with `{{ }}` interpolation.
  Angular escapes the text, so a payload such as `<img src=x onerror=alert(1)>` shows as plain
  text. This is safer than sanitizing, because no user HTML is ever parsed.

## Accessibility

- The new-task input has a `<label>` and sits in a real `<form>`, so Enter and the button
  both submit.
- The page uses `<main>`, `<header>`, labelled `<section>`s, headings and `<ul>`/`<li>` lists.
- Each Delete button names its task (`aria-label="Delete <task>"`). Each checkbox is
  labelled by its task text.
- The stats use a `<dl>` with `aria-live="polite"`, and the bar has `role="progressbar"` with
  `aria-valuenow`.
- Keyboard focus styles are visible, and some text colours were darkened for better
  contrast.

## Tests

10 specs cover the service logic (stats, immutability, trimming), the welcome service (script
stripped, request runs once for many subscribers), the list component (XSS-safe rendering,
empty state, outputs) and the app shell.
