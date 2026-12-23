# Design

TILA is a calm learning product UI: clear hierarchy, accessible contrast, Tailwind utility classes.

The look is minimal and professional: white surfaces, near-black text, thin borders and one blue accent.

## Global styles

All global CSS is in `Web/src/styles/`. `main.tsx` imports `index.css`, which loads the rest. Pages do not have their own CSS files.

| File | Holds |
|---|---|
| `tokens.css` | Colour values as CSS variables |
| `base.css` | Element defaults, focus outline, reduced motion |
| `components.css` | Shared looks such as `.btn`, `.card`, `.field` and `.option` |

`tailwind.config.js` maps the variables to class names and holds the type sizes, radii and shadows.

## Tokens

Use these names in components, never raw hex. If a token is missing, add it once in `tokens.css` and `tailwind.config.js`.

| Role | Classes |
|---|---|
| Background | `surface` (white), `paper` (side panels), `fill` (hover, chips, question bubbles) |
| Text | `ink`, `muted` |
| Borders | `line`, `line-strong`, `field` (inputs) |
| Accent | `accent`, `accent-soft` (selected), `accent-ring`, `accent-light` |
| Errors | `danger`, `danger-soft`, `danger-line`, `warning` |
| Subjects | `subject-teal`, `-violet`, `-orange`, `-pink`, `-gold`. Use them through `shared/subjects.ts` |

Tailwind only keeps class names it can read in the source. Write them out in full instead of building them from variables.

## Typography

The font is Geist, in weights 400, 500 and 600. Use the size roles: `text-display` and `text-section` on the landing page, then `text-title`, `text-subtitle`, `text-heading`, `text-lead`, `text-body`, `text-label`, `text-caption` and `text-figure`. Do not add one-off sizes such as `text-[13px]`.

## Icons

Use `lucide-react`. Give icon-only buttons an `aria-label`.

## Components

- Shared primitives live in `shared/components`.
- Layout chrome in `layout/`.
- Feature-specific UI stays under `features/<name>/components`.
- Loading / empty / error states should be consistent across features. Use `LoadState` for loading and errors.
- Keep controls at least 44px tall, and give every input a visible label.

## Motion

Use motion sparingly for presence (page enter, chat message appear). Prefer CSS animations already in the project over new libraries.

## Brand test

Landing and first authenticated shell should read as TILA, not a generic dashboard template.
