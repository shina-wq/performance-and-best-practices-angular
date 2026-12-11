# Performance & Best Practices: Angular To-Do

A legacy, monolithic Angular to-do app, refactored step by step to meet modern Angular
performance, architecture, security and accessibility standards.

## Getting started

```bash
npm ci
npm start        # dev server on http://localhost:4200
npm run build    # production build
npm test         # unit tests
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
