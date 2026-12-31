# Professional Project Portfolio - Érik Costa

Source code for the personal portfolio website of Érik de Moraes Costa, deployed at [www.erikdmcosta.com](https://www.erikdmcosta.com/).

This repository contains a static, trilingual (`en-US`, `es-AR`, `pt-BR`) single-page portfolio built with semantic HTML, custom CSS, vanilla JavaScript, self-hosted fonts and graphics, and an `esbuild` production bundling script.

## Architecture & Features

- **On-demand localization (`EN` / `ES` / `PT`):** Ships in `en-US` and lazy-loads `js/i18n.js` (`es-AR` and `pt-BR`) on `.lang` switcher interaction, updating text, ARIA/meta attributes, form validation prompts, and localized terminal SVGs.
- **Viewport-triggered slider:** Fetches Swiper `9.4.1` via `IntersectionObserver` (`800px` root margin) when the `#education` carousel nears the viewport.
- **Theme and motion controls:** Toggles between Dracula dark (`#282a36`) and Alucard light (`#fffbeb`) themes via View Transitions, with a `Pause animations` toggle and `prefers-reduced-motion` CSS support.
- **Accessibility and contact fallback:** Includes a `Skip to content` link, ARIA live regions, `Escape`-dismissible menus, one-click email copy, and a `mailto:` fallback panel (`Open in Gmail`, `Copy message`, and `send@erikdmcosta.com`).
- **Self-hosted assets:** Bundles four Poppins WOFF2 weights (30,012 bytes total), four SVG illustrations (2,983 bytes total), an inline SVG favicon, and 16 Boxicons `2.1.4` CSS masks without external CDNs.
- **Sections and metadata:** Covers Home, About Me, What I Do, Career Highlights, Work Experience, Technical Skills, Education and Training, and Contact Me, paired with Open Graph, Twitter Card, and Schema.org `Person` JSON-LD metadata.

## Tech Stack

- **Markup:** HTML5 (`index.html`)
- **Styling:** CSS3 (`css/style.css`) with custom properties, Flexbox/Grid layouts, View Transitions, and inline SVG masks
- **Scripting:** Vanilla JavaScript (`js/script.js`, `js/i18n.js`)
- **UI Library:** Swiper `9.4.1` (vendored under `vendor/`)
- **Build Tooling:** Node.js ESM script (`build.mjs`) and `esbuild` (`^0.25.0`)
- **Server Configuration:** Apache `.htaccess` (`mod_rewrite`, `mod_deflate`, `mod_headers`)

## Project Structure

```text
Professional_Project_Portfolio/
├── .htaccess                    # Apache redirect, compression, and cache headers
├── build.mjs                    # Node.js / esbuild production build script
├── index.html                   # Main HTML entry point (en-US source)
├── LICENSE                      # Repository license (The Unlicense)
├── package.json                 # Build script and esbuild devDependency
├── README.md
├── css/
│   └── style.css                # Site styles, themes, and inline Boxicons masks
├── fonts/
│   ├── LICENSE                  # SIL Open Font License 1.1
│   ├── poppins-400.woff2
│   ├── poppins-500.woff2
│   ├── poppins-600.woff2
│   └── poppins-700.woff2
├── images/
│   ├── infrastructure.svg
│   ├── terminal.svg             # English terminal illustration
│   ├── terminal-es.svg          # Spanish terminal illustration
│   └── terminal-pt.svg          # Portuguese terminal illustration
├── js/
│   ├── i18n.js                  # es-AR and pt-BR translation dictionary
│   └── script.js                # Navigation, theme, lazy loading, and contact logic
└── vendor/
    ├── swiper-bundle.min.css    # Swiper 9.4.1 styles
    ├── swiper-bundle.min.js     # Swiper 9.4.1 bundle
    └── swiper-LICENSE           # Swiper MIT License
```

Running a production build generates an untracked `dist/` directory containing the deployable output.

## Local Setup & Build Workflow

### Static Preview

The source files use standard HTML, CSS, and browser JavaScript without a compile step required during development. `package.json` does not define a local dev-server script, so serve the repository root (or `dist/` after building) using any local static HTTP server.

### Production Build

From the repository root, install dependencies and run the build script:

```bash
npm install
npm run build
```

`npm run build` executes `node build.mjs`, which performs the following steps:

1. Verifies that `<link rel="stylesheet" href="css/style.css" />` exists in `index.html` before deleting any existing `dist/` directory.
2. Copies `images/`, `fonts/`, `vendor/`, and `.htaccess` into `dist/`.
3. Minifies `js/script.js`, `js/i18n.js`, and `css/style.css` using `esbuild`.
4. Rewrites `../fonts/` asset paths to `fonts/` in the minified CSS and inlines it inside a `<style>` block in `dist/index.html` to remove the external stylesheet request.
5. Computes an 8-character SHA-1 hash across the minified scripts, minified CSS, and Swiper vendor bundles, appending `?v=<hash>` to `js/script.js` in `dist/index.html` (reused by `js/script.js` when dynamically loading `js/i18n.js` and Swiper).

## Deployment

Pushes to the `main` branch are mirrored automatically to Hostinger to update [www.erikdmcosta.com](https://www.erikdmcosta.com/).

The root `.htaccess` file configures Apache with:

- **HTTPS and non-`www` canonicalization (`mod_rewrite`):** `301` redirect from HTTP or `www.` requests to `https://<domain>`.
- **Compression (`mod_deflate`):** `DEFLATE` compression for `text/html`, `text/css`, `application/javascript`, and `image/svg+xml`.
- **Caching (`mod_headers`):** Sets `public, max-age=31536000, immutable` for `.css`, `.js`, and `.woff2`, `public, max-age=2592000` (30 days) for `.svg`, and `no-cache` for `.html`.

Note: Because `.htaccess` marks `.css` and `.js` responses as `immutable` for one year, production deployments should serve the contents of `dist/` (which applies `?v=` content hashes) or restrict non-runtime root files (`build.mjs`, `package.json`, `README.md`, `LICENSE`) in `.htaccess` when mirroring the repository root directly.

## Licensing & Third-Party Assets

- **Portfolio code:** Dedicated to the public domain under **The Unlicense**. See [`LICENSE`](./LICENSE).
- **Poppins font (`fonts/`):** Licensed under the **SIL Open Font License, Version 1.1** (Copyright 2020 The Poppins Project Authors). See [`fonts/LICENSE`](./fonts/LICENSE).
- **Swiper `9.4.1` (`vendor/`):** Licensed under the **MIT License** (Copyright 2019 Vladimir Kharlampidi). See [`vendor/swiper-LICENSE`](./vendor/swiper-LICENSE).
- **Boxicons `2.1.4` (`css/style.css`):** 16 icon SVG masks from `boxicons.com` embedded as CSS data URIs.

## Contact

- **Website:** [www.erikdmcosta.com](https://www.erikdmcosta.com/)
- **LinkedIn:** [linkedin.com/in/erikdmcosta](https://www.linkedin.com/in/erikdmcosta)
- **Email:** [send@erikdmcosta.com](mailto:send@erikdmcosta.com)