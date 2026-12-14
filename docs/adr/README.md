# Architecture Decision Records

This folder records the significant decisions made about the Starfield theme: what was decided, why, and what follows from it.

Each record is a numbered Markdown file, `NNNN-short-title.md`, using the format of Michael Nygard's ADRs: Status, Context, Decision, Consequences. Records are not edited after they are accepted. To change a decision, add a new record and mark the old one "Superseded by ADR-NNNN". When a new record changes only part of an older decision and the rest still stands, mark the old one "Accepted, amended by ADR-NNNN" instead, and list it under "Amends" in the new record. In both cases the Status line is the only thing edited in the old record.

| ADR | Title | Status | Date |
|---|---|---|---|
| [0001](0001-private-posts-are-unlisted.md) | Private posts are unlisted, not hidden | Superseded by [0008](0008-unlisted-pages-use-hugo-build-options.md) | 2026-11-22 |
| [0002](0002-colour-tokens-and-readability.md) | Colour tokens, readability rules and modern CSS | Accepted, amended by [0007](0007-stars-come-from-the-main-menu.md) | 2026-11-22 |
| [0003](0003-code-highlighting-tokyo-night.md) | Code highlighting uses Tokyo Night (Moon), adapted to the theme tokens | Accepted | 2026-11-22 |
| [0004](0004-constellation-lines-follow-links.md) | Constellation lines follow real links between pages | Accepted, amended by [0007](0007-stars-come-from-the-main-menu.md) | 2026-11-23 |
| [0005](0005-hud-layout-for-about.md) | A HUD layout, used first on the About page | Accepted, amended by [0007](0007-stars-come-from-the-main-menu.md) | 2026-11-23 |
| [0006](0006-flat-blog-posts-and-shared-images.md) | Blog posts are flat, date-first files; pictures go in a shared folder | Accepted | 2026-11-23 |
| [0007](0007-stars-come-from-the-main-menu.md) | The home sky's stars come from Hugo's main menu | Accepted | 2026-12-01 |
| [0008](0008-unlisted-pages-use-hugo-build-options.md) | Unlisted pages use Hugo's build options, not a theme flag | Accepted | 2026-12-01 |
| [0009](0009-block-ai-training-crawlers-by-default.md) | The theme blocks AI-training crawlers by default, with a static robots.txt | Accepted | 2026-12-04 |
| [0010](0010-github-activity-is-fetched-at-build-time.md) | GitHub activity is fetched at build time by a shortcode | Accepted, amended by [0011](0011-github-shortcode-skips-empty-repositories.md) | 2026-12-04 |
| [0011](0011-github-shortcode-skips-empty-repositories.md) | The github shortcode skips empty repositories | Accepted | 2026-12-14 |
