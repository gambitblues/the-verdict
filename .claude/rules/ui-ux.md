# UI/UX Craft & Polishing Rules

Apply senior-level product design and frontend craft to all UI tasks. **Never cram every pattern into one view**—select only what fits the page's purpose, prioritizing clarity, readability, visual hierarchy, and user ergonomics.

## 1. UX Polishing & Edge Cases (Mandatory)
- **States:** Always handle Empty State, Error State, Disabled, Offline State, and Skeleton Screen (prefer over spinners).
- **Feedback & Flows:** Use Optimistic UI, Toast/Snackbar, Toggle, Inline Validation (real-time), Progressive Disclosure, and Undo Pattern (prefer over confirmation modals for reversible actions).
- **Interaction Feel:** Preserve Origin Awareness and prevent Change Blindness. Apply Hover Intent, Lift & Blur, Magnetic Snap, Shake Animation (errors), Ripple Effect, Staggered Animation, Shared Element Transition, and subtle tactile physics (Rubber Banding, Fling, Squash & Stretch, Gooey Effect) where appropriate.

## 2. UI Visual Craft (Surface, Geometry, Typography, Color)
- **Surface & Depth:** Layered Shadows (multi-stop, soft), 1px Hairline Borders (translucent/inner highlight), Glassmorphism (`backdrop-blur`), Subtle Noise/Grain, and Mesh Gradients.
- **Layout & Geometry:** Bento Grid, 8pt Grid System (4/8px spacing rhythm), Concentric Border Radius (`inner = outer - padding`), Squircle curvature, and Optical Alignment.
- **Typography & Color:** Tabular Numerals for dynamic numbers/tables, Tight Tracking for display headings, 60-30-10 color ratio, Dark Mode Elevation (stepped dark grays, never pure `#000` surfaces), and Semantic Colors.

## 3. Motion & Animation Principles
- **Physics & Easing:** Prefer Spring Physics and Slow In / Slow Out easing over linear transitions. Use Anticipation, Follow Through & Overlapping, subtle Overshoot, and Arc Motion.
- **Transitions:** Shared Element Transitions, Staggering, Rolling Numbers (KPIs), Morphing, Masking Reveal, Parallax/Scroll-Driven Animations, and Spatial Continuity.
- **Restraint & A11y:** Follow Fukinsei (asymmetric balance) and Shibui (understated elegance). Always respect `prefers-reduced-motion` and animate GPU-composited properties (`transform`, `opacity`) only.

## 4. Domain-Specific Component Patterns
When building these views, default to proven patterns:
- **Hero:** Center, Split, Full-Bleed, Video BG, Bento Grid, Product-Preview, Display-Type, or Search-First Hero.
- **Charts & Analytics:** KPI Cards, Sparklines, Donut, Stacked Bar, Heatmap, Waterfall, Funnel, Gauge.
- **Chart Interactivity:** Cross-filtering, Drill-down, Date Range Picker, Legend Toggle, Brush/Zoom, Crosshair, Period Comparison, What-if Sliders.
- **Data Tables:** Pivot/Cross-tab, Grouped Subtotals, Expandable Rows, Rankings, Inline Data Bars, Traffic-Light Status, Delta/Change Columns, Sticky Headers.
- **Diagrams & Planning:** Flowchart, Mind Map, Swimlane, Gantt, 2x2 Matrix, Fishbone, Treemap, Sankey.
- **Drag & Drop:** Kanban, Dropzones, Drop-to-Folder, Snap-to-Grid, Drag-to-Group, Drag-to-Cart, Resize Handles, Marquee/Drag Selection.
- **Calendar & Schedule:** Event Dots, All-Day Bars, Mini Calendar, Weekly Timeline, Overlap Layout, Drag-to-Book, Current-Time Indicator, Agenda List.

## 5. Vanilla HTML/CSS/JS Implementation Standards

This repo is plain HTML/CSS/JS with no build step. Do not introduce Tailwind, Framer Motion, or any other framework or dependency unless the user asks.

### Design Tokens (CSS Variables)
- **Tokens first:** Define tokens in `:root` and reference them with `var()`. Reuse a page's existing names (`--bg`, `--surface`, `--border`/`--line`, `--text`, `--muted`) before adding new ones, and add only the tokens the page uses.
  ```css
  :root {
    /* 8pt spacing (4px half-step) */
    --space-1: 4px;
    --space-2: 8px;
    --space-3: 12px;
    --space-4: 16px;
    --space-6: 24px;
    --space-8: 32px;
    --space-12: 48px;
    --space-16: 64px;

    /* Color: stepped dark elevation, lighter = closer */
    --bg: #101010;
    --layer-1: #181818;
    --layer-2: #202020;
    --surface: rgba(255, 255, 255, 0.055);
    --border: rgba(255, 255, 255, 0.12);
    --text: #f6f6f6;
    --muted: #a5a5a5;
    --success: #6ee7b7;
    --warning: #fcd34d;
    --danger: #fca5a5;
    --info: #7dd3fc;

    /* Layered shadows */
    --highlight: inset 0 1px 0 rgba(255, 255, 255, 0.06);
    --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.2), 0 4px 12px rgba(0, 0, 0, 0.16);
    --shadow-lg: 0 2px 4px rgba(0, 0, 0, 0.2), 0 12px 32px rgba(0, 0, 0, 0.28), 0 32px 80px rgba(0, 0, 0, 0.32);

    /* Easing and duration */
    --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
    --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
    --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
    --ease-spring-soft: cubic-bezier(0.34, 1.2, 0.64, 1);
    --dur-fast: 150ms;
    --dur-base: 250ms;
    --dur-slow: 500ms;
  }
  ```
- **8pt Rhythm:** Use `--space-*` for `padding`, `margin`, and `gap`. Avoid one-off pixel values except for optical alignment.
- **Concentric Radius:** Derive the inner curve: `border-radius: calc(var(--radius-lg) - var(--space-2))` inside a parent with `padding: var(--space-2)`.
- **Surfaces:** Combine `background: var(--layer-1)`, `border: 1px solid var(--border)`, and `box-shadow: var(--highlight), var(--shadow-sm)`. For glass, use `background: var(--surface)` with `backdrop-filter: blur(12px)`, sparingly.

### Typography
- Apply `font-variant-numeric: tabular-nums` to KPIs, prices, timers, counters, and table numbers. Right-align numeric table columns.
- Tighten display headings with negative `letter-spacing` in `em`, and scale them with `clamp()`.

### Motion
- **Easing choice:** `--ease-out` for entrances and reveals, `--ease-in-out` for on-screen movement, `--ease-spring` for small interactions, `--ease-spring-soft` for larger surfaces. Use `linear` only for constant motion such as a spinner.
- **Spring limits:** A `cubic-bezier` spring overshoots only once. Use it on `transform`, never on `opacity`.
- **GPU-Only Rule:** Animate only `transform` and `opacity`. Never animate `width`, `height`, `top`, `left`, `margin`, or `box-shadow`, and never write `transition: all`. Short `color`, `background-color`, and `border-color` transitions are allowed on small controls.
- **Shadow lift:** Put the larger shadow on a pseudo-element and fade its `opacity`.
- **`will-change`:** Add it just before a heavy animation and remove it afterwards. Never apply it globally.
- **Tactile feedback:** Limit hover effects to devices that hover, and always provide `:focus-visible`.
  ```css
  .button { transition: transform var(--dur-base) var(--ease-spring); }
  @media (hover: hover) and (pointer: fine) {
    .button:hover { transform: translateY(-1px); }
  }
  .button:active { transform: scale(0.98); transition-duration: var(--dur-fast); }
  .button:focus-visible { outline: 2px solid var(--info); outline-offset: 2px; }
  ```
- **Staggered Lists:** Set `--i` per item and use `transition-delay: calc(var(--i) * 40ms)` with `translateY(8px) -> 0` and `opacity: 0 -> 1`. Cap the total delay at about 300ms.
- **Error Shake:** Run once for about 350ms, alongside a text error message.
  ```css
  @keyframes shake {
    20% { transform: translateX(-6px); }
    40% { transform: translateX(6px); }
    60% { transform: translateX(-4px); }
    80% { transform: translateX(4px); }
  }
  ```

### JavaScript
- Toggle state with classes, `data-*`, or `aria-*` attributes and let CSS animate it. Use the Web Animations API (`element.animate()`) only for values known at runtime.
- **Scroll reveals:** Use `IntersectionObserver`, not `scroll` listeners, and `unobserve` after the first reveal. Content must stay visible if JavaScript fails.
- **Shared elements and layout changes:** Use FLIP: measure before and after with `getBoundingClientRect()`, then animate the difference with `transform`.
- **Per-frame updates:** Use `requestAnimationFrame` for rolling numbers and pointer effects. Batch layout reads before writes.

### Reduced Motion (Mandatory)
- Include this in every stylesheet, after all other rules:
  ```css
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-delay: 0ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      transition-delay: 0ms !important;
    }
  }
  ```
- CSS does not stop JavaScript-driven motion. Check it before `element.animate()`, `requestAnimationFrame` effects, or smooth scrolling, and jump straight to the final state:
  ```js
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) showFinalState();
  else runAnimation();
  ```

## 6. Implementation Guardrails
- Before coding a new view, briefly state which 3–5 patterns above best fit the context.
- Maintain responsive layouts and generous whitespace; avoid visual clutter.
