# ADR-0005: A HUD layout, used first on the About page

- **Status:** Accepted, amended by [ADR-0007](0007-stars-come-from-the-main-menu.md)
- **Date:** 2026-11-23

## Context

The user wants the look of a sci-fi game's character-setup screens (reference screenshots in `sampleGraphics/`):

- a deep blue backdrop with out-of-focus lights;
- a squared display title;
- translucent blue panels with a cyan edge and one swept corner;
- a menu whose selected item is a glowing crimson bar with gold text;
- a slim scroll track with a round thumb;
- a centred cyan info plate in a tech frame;
- round key hints.

The user asked for the style as CSS classes, applied **only to the About page for now**.

The theme recreates the *style* with its own markup and wording. It does not copy the game's screens, text, symbols or controller glyphs.

## Decision

1. **An opt-in page layout.** `layouts/hud.html` is used by any page with `layout = 'hud'` in its front matter. Only About sets it, in the site and in the example site.
2. **Components in `assets/starfield/css/hud.css`,** in a cascade layer, `starfield.hud`, placed after the page styles. The file is bundled with the other stylesheets. The classes are:
   - `.hud-screen`, `.hud-title`;
   - `.hud-panel` (with `--brief` and `--detail` variants) and `.hud-prose`;
   - `.hud-scroll`;
   - `.hud-list`, where the selected item is `.is-selected` or `[aria-current="page"]`;
   - `.hud-emblem`, `.hud-plate`, `.hud-keys` and `.hud-key`.

   They use their own `--hud-*` tokens.
3. **Content mapping:**
   - The page title becomes the heading, and its `description` becomes the brief panel.
   - The site's `params.stars` become the menu, with the current page selected.
   - The page content goes in the detail panel.
   - The page's own star colour drives the emblem.
   - The plate shows the hero name and tagline, or the front matter's `plate` lines if set.
4. **Navigation:** HUD pages drop the sky canvas and the "Back to the sky" bar. Their own menu and the `Esc · Back to the sky` key (a real link, and the Escape key, handled in `sky.js`) take their place. The footer stays.
5. **Fonts:**
   - Michroma (display) and Exo 2 (text) come from the SIL Open Font License and are **self-hosted** in `static/fonts/`, with their licence files, Latin subset only (about 52 KB).
   - They are declared and preloaded in `head.html` only on HUD pages, so other pages never download them, and visitors' browsers never contact Google.

## Verification

- An axe-core WCAG 2 A/AA audit of the HUD About page found no violations. This includes gold on the crimson bar, cyan on the plate, and white text on the panels.
- Checked at desktop size and on a phone-sized screen. The layout stacks to one column below 860px.
- Escape returns to the sky. The Resume page and the other pages are unchanged.
- Both fonts load from the site itself.

## Consequences

- Other pages can adopt the look later by setting `layout = 'hud'`. No theme change is needed.
- The HUD has its own palette (`--hud-*`), separate from the starfield tokens in ADR-0002. If the HUD spreads to more pages, the two palettes should be reconciled.
- The key hints for Tab and Enter describe standard browser keys. They are hints, not new shortcuts.
- The theme now ships font files, and their OFL licence texts must stay alongside them.
