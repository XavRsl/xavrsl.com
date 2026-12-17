# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro (static output), deployed on Netlify. Replaces the old Nuxt 2 CV site. Zero client JavaScript by default; strict security headers via `netlify.toml`.

## Users

Staff and board members of small French associations, foundations and endowment funds (1 to 20 staff). Nobody on the team owns IT: the website was built by an agency or a former volunteer, email runs on Google Workspace or Microsoft 365, and security only comes up after an incident or a warning. They read the site after meeting Xavier (coworking, workshop, word of mouth) or after receiving one of his findings emails, and decide whether to book a free diagnostic.

## Product Purpose

Freelance consulting by Xavier Roussel for non-profits, in plain French, without jargon, on two pillars:
1. Sécurité: websites, email, accounts and access.
2. IA: helping teams adopt AI usefully and safely (use cases, automation of repetitive work, team training, usage rules / data protection).
The site must not read as "only a security scan": security is one entry point among others. Success = a visitor books a free first call (email or form).

## Positioning

A senior engineer (former sysadmin in charge of web hosting and email, former head of information systems, sole technical owner of a global scientific platform) who works only with associations, explains things simply, and checks before selling. Not a cybersecurity firm selling fear or tools: practical fixes and a person who stays accountable.

## Operating Context

Offer, plus a fixed-price AI workshop (see Capabilities), in three steps:
1. Diagnostic gratuit (30 min): passive checks of the domain (SPF, DKIM, DMARC, HTTPS, CMS and versions, public listings) plus a short interview.
2. Audit et corrections: one-page report (red/orange/green, three priorities) and fixes. From 300 € (shown as "à partir de").
3. Suivi mensuel: updates, monitoring, onboarding/offboarding of volunteers' accounts. From 50 €/month.

Always works with written authorization; never tests beyond public information without it.

## Capabilities and Constraints

- Language: French.
- Contact: contact@xavrsl.com (forwarded via ImprovMX). Netlify Forms available.
- Legal notice page: `/mentions-legales/` (`src/pages/mentions-legales.astro`), with SIREN 521 342 246. Legal status still to confirm: do not state one until then.
- Prices are starting points, still being tested. AI workshop (2 hours, up to 10 people, usage charter included): 400 €, fixed price, to be tested. Automation projects: "sur devis".
- Must look professional (user feedback: the "carnet de santé" sketch felt too limited and not pro enough).

## Brand Commitments

- Name: Xavier Roussel. Domain xavrsl.com.
- Voice: plain, calm, concrete, "tu/vous" = vous on the site. No fear marketing, no jargon without a one-line explanation.

## Evidence on Hand

- Anonymous scan of 52 non-profit domains (December 2026): 44 of 52 (85 %) do not enforce DMARC, so anyone can send email in their name; 6 have no SPF; 1 shows a browser security warning; several run end-of-life PHP or WordPress plugins. Never name the organizations.
- Background (from CV): Senior Full Stack Developer at Stuart (2022 to 2026); Founding Engineer, PubPeer Foundation (2017 to now, sole technical owner); Head of Information Systems Engineering, Université Paris Cité (2019 to 2022, team of 10); Systems Administrator, Université de Versailles (2010 to 2017: web hosting, virtualization, backups, email services).
- Sector figures: Solidatech / Recherches & Solidarités, "La place du numérique dans le projet associatif en 2025" (spring 2025 survey). Always cite the source and the year.
- No testimonials, client logos or case studies yet. Do not invent any.

## Product Principles

- Explain before selling: every risk comes with what it means in plain words and what to do.
- Proof over fear: real, anonymous figures; no scare imagery.
- Small and concrete: fixed scopes, starting prices, short timelines.
- Practise what is preached: the site itself must pass the checks it sells (headers, email auth, no trackers).

## Accessibility & Inclusion

WCAG 2.2 AA. Readable by non-technical, sometimes older board members: generous type size, strong contrast.
