---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: []
---

# Surface: home (src/pages/index.astro)

Mode: Persuade. Audience: staff and board members of small associations and foundations. Action: book a free first call (contact form or email). Proof: anonymous scan of 52 non-profit domains; Xavier's background. Constraints: French, WCAG AA, zero client JS, strict CSP, no invented testimonials or prices beyond PRODUCT.md.

## Direction contract

THESIS: The site reads like a foundation's annual activity report: chapters, pull quotes, engraved-style editorial illustrations. It refuses the consultant template (headline + button + three icon cards) and the cybersecurity fear look (dark, padlocks, code).

OWN-WORLD: Cool paper ground (#f3f4ef), ink (#12211b), deep report green (#0b5a43 / #083d2e) owning full-bleed chapter openers, mint tint (#d7e9df), a citron highlighter (#e6ef6a) used only to mark key figures and words. Source Serif 4 for display and figures, Public Sans for text. Hairline rules, column grids, running heads. Illustrations: single-weight ink line drawings with flat mint/green fills and fine hatching.

STORY: Visitor understands in one viewport that Xavier makes their association's digital tools safe (sécurité) and useful (IA); believes it through the 52-association finding and his background; acts by booking the free 30-min call.

FIRST VIEWPORT: Running head (name, "Conseil numérique · associations & fondations", nav). Left 7 cols: serif H1 "Un numérique sûr et utile pour votre association." with "sûr" and "utile" highlighted; lede; primary CTA + secondary link. Right 5 cols: large hero illustration (desk still life: laptop with site, sealed envelope, key ring, notebook with AI sparkle) drawn in ink. Hairline rule and table-of-contents strip at bottom: Sécurité / IA / Démarche / À propos.

FORM: Grounded candidate "rapport d'activité de fondation" (user-chosen, D; not the dealt challenger). seed:96fa6473d40a70c9

Signature motion: hero illustration strokes draw in once on load (stroke-dashoffset, ease-out, ~1.4s), off under prefers-reduced-motion; content visible without animation.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
