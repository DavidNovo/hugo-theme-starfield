# ADR-0002: Colour tokens, readability rules and modern CSS

- **Status:** Accepted, amended by [ADR-0007](0007-stars-come-from-the-main-menu.md)
- **Date:** 2026-11-22

## Context

The stylesheet grew from the prototype with one-off colour values: `--bg #0b0b14`, `--ink`, a translucent panel gradient, `--panel-border`, and `--dim`, which was body text at 62% opacity. Nothing said which colour was for what, and none of it had been measured against a contrast standard.

The DEVSA brand kit (devsa.community/branding) was reviewed as a model. Two of its ideas were worth adapting:

- **A named neutral scale with fixed jobs:** page, card, border, secondary text, primary text.
- **A readability rule:** text never drops below 50% opacity, and fainter treatments are only for dividers.

Its actual colours (rose, teal, orange and a gradient) were not adopted. They would clash with the star colours, which are this theme's identity and its navigation, and they are DEVSA's identity, whose kit asks others not to imply affiliation.

Measured against WCAG, the opacity rule is too weak for this theme:

- 50% text measures only 4.6–4.8:1 on Starfield's navy surfaces, against the 4.5:1 that WCAG AA requires for body text.
- Text drawn with opacity over the animated sky lets moving stars show through, so its contrast keeps changing.

A review also found the stylesheet missed several CSS features now supported in all current major browsers. One gap caused a real bug: `100vh` on the sky page is taller than the visible area on phones.

## Decision

### Colour tokens

A navy-tinted neutral scale, defined in OKLCH so lightness steps are perceptually even. Each step has one job:

| Token | Value | Job | Contrast (on `--space-900`) |
|---|---|---|---|
| `--space-950` | `oklch(14.5% 0.022 285)` | page and sky background | — |
| `--space-925` | `oklch(17.5% 0.032 280)` | panel, lower edge | — |
| `--space-900` | `oklch(21.5% 0.045 275)` | panel, upper edge | — |
| `--space-800` | `oklch(33% 0.05 270)` | borders and dividers (decoration only) | — |
| `--space-400` | `oklch(74% 0.03 285)` | secondary text | 7.6:1 |
| `--space-50` | `oklch(95% 0.022 290)` | primary text | 15.1:1 |
| `--accent` | `oklch(85% 0.11 222)` | links and focus outlines | 11.4:1 |

Templates and styles use **role tokens**, never the scale directly: `--color-bg`, `--color-surface`, `--color-surface-low`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-link`, `--color-focus` and `--sky-star`. Sites override roles in `custom.css`.

The canvas script reads `--color-bg` and `--sky-star` from the stylesheet, so a site's colour overrides reach the sky too. The fallbacks are hex values.

The star colours (`params.stars`) stay outside the scale. They are used only for things tied to their own page: the star, the header dot, and the warp and arrival fade. Glows are derived from them with `color-mix()`.

### Readability rules

1. **Text uses solid colours, never opacity.** Secondary text gets its own token (`--color-text-muted`). Opacity and `color-mix()` transparency are only for decoration: borders, glows, backdrop stars and the code-chip tint. Opacity may still animate text in or out of view, as with labels on hover and the warp; it is never a resting text colour.
2. **Contrast targets are WCAG 2.2 AA:** 4.5:1 for body text, and 3:1 for large text and interface elements such as focus outlines. Every text token is checked against the lightest surface it can sit on (`--space-900`).
3. **Long text sits on a solid surface.** The panel and the header bar are opaque. Text placed directly on the sky (star labels and the hero) carries a halo in the background colour.

### Modern CSS

- `@layer starfield.tokens, starfield.base, starfield.sky, starfield.page, starfield.motion`. A site's unlayered `custom.css` always beats the theme, whatever its specificity.
- OKLCH colours and `color-mix()`.
- `color-scheme: dark`, so scrollbars and built-in form controls match.
- `dvh` units, with `vh` fallbacks, for full-height layouts.
- Native CSS nesting.
- `text-wrap: balance` for headings and `text-wrap: pretty` for paragraphs and list items.
- Logical properties (`inline-size`, `margin-inline`, `inset-inline-start` and so on), and the individual `translate` property.
- A visible `:focus-visible` outline in `--color-focus`.

The star positions in the markup stay as physical `left` and `top` percentages, because they are coordinates in the sky, not text-direction layout.

## Verification

- Contrast ratios were computed from the OKLCH values (sRGB conversion, WCAG relative luminance).
- An axe-core WCAG 2 A/AA audit of the home, Blog, post (quote, code and link) and Resume pages found no violations.
- Checked visually: desktop, a phone-sized screen, JavaScript off, keyboard focus on the stars, and the warp.
- Hugo's minifier (Hugo 0.170.1) keeps the layers, nesting and OKLCH values intact.

## Alternatives considered

- **Adopt DEVSA's palette.** Rejected: it clashes with the star colours and is another organization's identity.
- **Adopt the "50% opacity minimum" rule as is.** Rejected: it only just passes AA on navy surfaces, and opacity text over the animated sky has unstable contrast.
- **Keep hex and `rgba()` colours.** Rejected: an even neutral scale and predictable contrast are harder to keep in sRGB, and derived shades would be hand-copied.

## Consequences

- The old variables `--bg`, `--ink`, `--dim`, `--accent` (as the link colour) and `--panel-border` are gone. Sites that overrode them in `custom.css` must switch to the role tokens.
- Any new text style must use a text role token and meet the targets above. Any new colour gets a role first.
- Browsers without support for layers, nesting, OKLCH or `color-mix()` (all older than 2023) are not supported. The canvas falls back to hex colours if it cannot parse a token.
- Hugo's default code-highlighting style (Monokai) has its own olive background, which does not match the panel. Its colours are outside this token system until the theme chooses or provides a highlighting style.
