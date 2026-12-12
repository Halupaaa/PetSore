# Pet Store

Multi-page online pet food store (Home, Catalog, Product details, Cart) built for the "Web Technologies and Web Design" course, lab 3 (SCSS, responsive layout, 7-1 architecture). Designs come from Figma (desktop 1440 and mobile 360).

## Quick start
```bash
npm install
npm run dev:vite      # Vite + json-server (API on :5174)
npm run lint          # ESLint (flat config, must be clean)
npm run build:vite    # lint + production build
npm run deploy        # build and publish dist/ to gh-pages
```

## Features
- Four pages assembled from EJS partials (`partial/`): shared nav and footer.
- Mobile-first responsive layout: 360–390px base, 768px (`md`) and 1280px (`lg`).
- Responsive hero image: `webp` with `srcset` (768 / 1440 / 2880).
- Custom checkbox filters, price range inputs, pack-size pills and a quantity stepper (small ES module `src/js/core/quantity.js`).

## SCSS architecture (7-1) — `src/styles/`
```
abstracts/   _variables (tokens from Figma, `$large-screen`, `$extra-large-screen`), _functions, _mixins
base/        _reset, _typography, _utilities, _animations, _print
components/  _buttons
layout/      _grid (container + row/col), _nav, _footer
pages/       _home, _catalog, _product (product details + cart)
themes/      _default (colour tokens as CSS custom properties)
vendors/     _fonts (Google Fonts import)
main.scss    single entry point
```
Naming follows BEM (`block__element--modifier`).

### Functions
- `em($pixels, $context)` – px to em (as in the course).
- `color-mix($a, $b, $weight)` – colour helper; `lighten()` / `darken()` are used for hover colours.
- `col-width($columns, $page-width, $gap)` – width of one grid column (as in the course).

### Mixins
- `large-screens` (min-width 768px), `extra-large-screens` (min-width 1280px) – media query mixins, mobile-first.
- `container`, `flex`, `flex-center`, `grid` – layout.
- `row`, `col` – custom grid with gutters (generates `.row`, `.col-1…12`, `.col-md-*`, `.col-lg-*`).
- `text-style($mobile, $desktop, $line-height)` – one text style across breakpoints.
- `card`, `visually-hidden`, `animate` – shared components.

### Utilities, animations, print
- Spacing (`.m-*`, `.p-*`, `.mt-*`, `.px-*` …), visibility (`.hidden`, `.hide-mobile`, `.show-mobile`, `.visually-hidden`).
- Keyframes `appear`, `fade`, `slide` with `.anim-*` classes (respect `prefers-reduced-motion`).
- Print stylesheet hides navigation, filters and buttons.
