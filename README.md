# Professional Project Portfolio - Érik Costa

Source code for the personal portfolio website of Érik de Moraes Costa, live at [www.erikdmcosta.com](https://www.erikdmcosta.com/).

It is a static, single-page site in three languages (`en-US`, `es-AR`, `pt-BR`), built with HTML, CSS, and vanilla JavaScript. It has no backend, and an `esbuild` script produces the optimized build.

## Features

- **Sections:** Home, About Me, What I Do, Career Highlights, Work Experience, Technical Skills, Education and Training, and Contact Me.
- **Languages:** The page opens in `en-US`, with `es-AR` and `pt-BR` available from the header. Text, ARIA and meta attributes, form messages, and the terminal illustration follow the selected language.
- **Themes:** Dracula dark (default) and Alucard light, cross-faded with View Transitions or an opacity fade where unsupported.
- **Motion control:** `Pause animations` pauses animations, disables transitions, and makes scrolling and slide changes instant. The `prefers-reduced-motion` media query currently covers only the email tooltip and contact fallback panel.
- **Contact without a server:** The form opens a `mailto:` draft and offers `Open in Gmail`, `Copy message`, and `send@erikdmcosta.com` as fallbacks. The envelope icon copies the address and opens `mailto:`.
- **Accessibility:** `Skip to content` link, live status regions, `Escape` to close the mobile menu and email tooltip, and focus moved to the target section after in-page navigation.
- **Deferred slider:** Swiper loads when the `#education` carousel is within `800px` of the viewport. Slides remain scrollable before it loads.
- **Local assets:** Four Poppins WOFF2 weights (30,012 bytes total), four SVG illustrations (2,983 bytes total), an inline SVG favicon, and 17 Boxicons masks. No assets come from third-party CDNs.
- **Metadata:** Page description, Open Graph, Twitter Card, and Schema.org `Person` JSON-LD.

Language, theme, and motion choices are not saved between visits.

## Architecture

- `index.html` holds the page content in English, which stays visible without JavaScript. Interactive features require JavaScript.
- `js/script.js` is the only script loaded up front. It loads `js/i18n.js` and Swiper when needed, reusing its own `?v=` query string.
- `js/i18n.js` keys each translation by its English source text, ignoring differences in whitespace. When you change text in `index.html`, update the matching key, or that string stays in English.

## Tech Stack

- **Markup:** HTML5
- **Styling:** CSS3 with custom properties, Flexbox, Grid, and SVG data URI masks
- **Scripting:** Vanilla JavaScript
- **UI library:** Swiper `9.4.1`, vendored in `vendor/`
- **Build:** Node.js ES module (`build.mjs`) with `esbuild` `^0.25.0`
- **Server configuration:** Apache `.htaccess` (`mod_rewrite`, `mod_deflate`, `mod_headers`)

## Project Structure

```text
Professional_Project_Portfolio/
├── .htaccess                    # Redirect, compression, and cache headers
├── build.mjs                    # Production build script
├── index.html                   # Page content and metadata
├── LICENSE                      # The Unlicense
├── package.json                 # Build script and esbuild dependency
├── README.md
├── css/
│   └── style.css                # Layout, themes, animations, and icons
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
│   ├── i18n.js                  # es-AR and pt-BR translations
│   └── script.js                # Navigation, theme, contact, and lazy loading
└── vendor/
    ├── swiper-bundle.min.css
    ├── swiper-bundle.min.js
    └── swiper-LICENSE           # MIT License
```

## Local Setup

No build step is needed during development. `package.json` does not define a development server, so serve the repository root with any static HTTP server.

## Build

With Node.js and npm installed, run from the repository root:

```bash
npm install
npm run build
```

`npm run build` runs `node build.mjs`, which:

1. Checks that `index.html` links `css/style.css`, and stops before deleting anything if it does not.
2. Recreates `dist/` and copies `images/`, `fonts/`, `vendor/`, and `.htaccess` into it.
3. Minifies `js/script.js`, `js/i18n.js`, and `css/style.css` with `esbuild`.
4. Rewrites `../fonts/` paths to `fonts/` and inlines the CSS into `dist/index.html`.
5. Appends `?v=<hash>` to the `js/script.js` URL. The 8-character SHA-1 hash covers both scripts, the CSS, and the Swiper files.

To preview the production build, serve `dist/` with a static HTTP server.

## Deployment

Pushes to `main` are mirrored automatically to Hostinger, which serves the production site.

The build script is designed for publishing the contents of `dist/`. The repository does not include a workflow that runs the build during deployment, and `dist/` is not committed.

The `.htaccess` file configures:

- A `301` redirect from HTTP or `www.` requests to HTTPS on the bare domain.
- `DEFLATE` compression for `text/html`, `text/css`, `application/javascript`, and `image/svg+xml`.
- The following cache headers:

| Files | `Cache-Control` |
| --- | --- |
| `.css`, `.js`, `.woff2` | `public, max-age=31536000, immutable` |
| `.svg` | `public, max-age=2592000` |
| `.html` | `no-cache` |

Only the `dist/` build versions script URLs and inlines the stylesheet. If source files are served as committed, returning visitors can keep old CSS and JavaScript for up to one year. Fonts and images are not versioned, so rename a file when you change its contents.

## Licensing

- **Portfolio code:** [The Unlicense](./LICENSE).
- **Poppins:** [SIL Open Font License 1.1](./fonts/LICENSE), Copyright 2020 The Poppins Project Authors.
- **Swiper `9.4.1`:** [MIT License](./vendor/swiper-LICENSE), Copyright (c) 2019 Vladimir Kharlampidi.
- **Boxicons `2.1.4`:** Icons from [boxicons.com](https://boxicons.com), embedded in `css/style.css`. See the upstream project for license terms.

Third-party assets remain under their own licenses.

## Contact

- **Website:** [www.erikdmcosta.com](https://www.erikdmcosta.com/)
- **LinkedIn:** [linkedin.com/in/erikdmcosta](https://www.linkedin.com/in/erikdmcosta)
- **Email:** [send@erikdmcosta.com](mailto:send@erikdmcosta.com)