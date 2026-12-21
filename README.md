# xavrsl.com

Website of Xavier Roussel, freelance engineer helping French associations and foundations with digital security and AI.

Live site: [xavrsl.com](https://xavrsl.com)

## Features

- Single landing page in French: security, AI, approach and pricing, about, contact.
- Animated product-style demos in pure CSS, played once when they scroll into view.
- Blog (`/blog/`): short articles in French on security, AI and tools.
- Diagnostic flash (`/diagnostic-flash/`): free, passive check of a domain (SPF, DMARC, MX, HTTPS, HSTS, security headers, visible versions). The only page rendered on demand, as a Netlify function. Code in `src/lib/diagnostic/`.
- Contact form handled by Netlify Forms, with a honeypot field against spam.
- SEO: sitemap, `robots.txt`, share image (`public/img/partage.jpg`) and schema.org data.
- Legal notice page (`/mentions-legales/`) and a thank-you page (`/merci/`).

## Privacy and security

- No cookies, no analytics, no third-party scripts or fonts.
- One small first-party script (`public/js/demos.js`). Without it, or with reduced motion, every demo shows its final state and forms still work.
- Strict security headers in `netlify.toml`: Content Security Policy without `unsafe-inline`, HSTS, `nosniff`, Referrer-Policy, Permissions-Policy.

## Stack

- [Astro](https://astro.build) static site, Node 22 (`.nvmrc`), with the `@astrojs/netlify` adapter for the one on-demand page.
- Self-hosted Geist and Geist Mono variable fonts.
- Hosted on [Netlify](https://www.netlify.com).

## Project structure

```text
public/          Static files: fonts, images, demo script, favicon
src/layouts/     Base layout: head, header, footer
src/pages/       index, blog, mentions-legales, merci
src/content/     Blog articles (Markdown), one file per article
src/lib/         Blog helpers: sorting, dates, reading time
src/lib/diagnostic/  Diagnostic flash: checks, safe network requests, rate limit
src/styles/      Global styles and design tokens
DESIGN.md        Design system: colours, type, layout, motion
PRODUCT.md       Audience, offer and content rules
netlify.toml     Build settings and HTTP headers
```

## Development

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static output in dist/
npm run preview   # serve dist/ locally
```

## Writing an article

Add `src/content/blog/<slug>.md`. The file name becomes the URL.

```yaml
---
title: "..."
description: "..."
seoTitle: "..."   # optional: for search results, 60 characters max
topic: Sécurité   # or IA, Outils
date: 2026-12-17
draft: true       # optional: visible in dev, not published
---
```

A blockquote renders as the "À retenir" box. Avoid code blocks: their inline styles are blocked by the CSP.

## Deployment

Every push to `main` is built and deployed by Netlify (`npm run build`, publish `dist/`).

## Contributing

This is a personal website. Issues and pull requests are not accepted.

## License

© Xavier Roussel. All rights reserved. Text, photos and design may not be reused without permission.
