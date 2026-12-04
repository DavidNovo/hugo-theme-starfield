# ADR-0003: Code highlighting uses Tokyo Night (Moon), adapted to the theme tokens

- **Status:** Accepted
- **Date:** 2026-11-22

## Context

Hugo highlights code with Chroma and, by default, writes the colours as inline styles in the Monokai style. Monokai's olive background (`#272822`) clashed with the navy panel, and its colours were outside the token system set up in [ADR-0002](0002-colour-tokens-and-readability.md).

Common dark styles were measured against the theme's surfaces using ADR-0002's 4.5:1 rule:

| Style | Comment contrast | Failing token types |
|---|---|---|
| One Dark | 4.7:1 | none |
| GitHub Dark | 5.7:1 | whitespace only |
| Tokyo Night (Night, Storm) | 2.0:1 | comments, errors, doc strings |
| Tokyo Night (Moon) | 2.1:1 | comments, errors, doc strings |
| Catppuccin Mocha | 3.6:1 | comments, doc strings |
| Dracula | 3.7:1 | comments, output |
| Nord | 3.4:1 | comments, errors and others |
| Monokai (Hugo default) | 3.6:1 | comments, errors |

One Dark and Tokyo Night (Moon), with its comments recoloured, were rendered side by side on the real panel. The user chose Tokyo Night: it is calmer, keeps most text a soft lavender-white, and suits the night-sky palette.

## Decision

1. **Style:** Tokyo Night (Moon). Its rules were generated with `hugo gen chromastyles --style=tokyonight-moon` and kept in `assets/starfield/css/syntax.css`, inside its own cascade layer, `starfield.syntax`.
2. **Adapted to the tokens:**
   - Code block backgrounds use a new role token, `--color-code-bg` (`--space-975`, `oklch(13% 0.02 280)`), a shade darker than the page, so blocks read as part of the panel.
   - Comments and doc strings use `--color-text-muted` (8.7:1) in place of Tokyo Night's comment colours (about 2:1). They stay italic.
   - Errors and deleted lines use `#ff757f`, the style's brighter red (7.8:1), in place of `#c53b53` (4.0:1).
   - Code blocks get a 1px `--color-border` outline.
3. **Bundling:** `syntax.css` is joined to `starfield.css` with `resources.Concat`, then minified and fingerprinted. It is one request, as before.
4. **Site requirement:** class-based highlighting must be switched on in each site's `hugo.toml`:

   ```toml
   [markup.highlight]
     noClasses = false
   ```

   A theme cannot set this. Hugo does not merge a theme's `markup` settings into the site, even with `_merge = 'deep'` in the theme (tested with Hugo 0.170.1). The README and the example site include the setting.

## Verification

- Every colour in `syntax.css` was measured against `--color-code-bg`. All are at least 4.5:1; the lowest is 7.8:1 (errors) and comments are 8.7:1.
- An axe-core WCAG 2 A/AA audit of two posts with Java, JavaScript, Bash and TOML blocks found no violations.
- Your site and the example site build with Hugo 0.170.1 and render `<pre class="chroma">` with no inline styles.

## Alternatives considered

- **One Dark.** It passes contrast unchanged, but the user preferred Tokyo Night's look.
- **Tokyo Night as generated.** Rejected: comments at about 2:1 and errors at 4.0:1 fail ADR-0002.
- **Keep inline styles and override them with `!important`.** Rejected: only the background could be overridden. The token colours would stay Monokai.

## Consequences

- Sites that leave out `noClasses = false` get Hugo's inline Monokai colours: readable, but off-theme. The README calls this out.
- `syntax.css` is generated, then hand-edited. To regenerate it after a Hugo or Chroma upgrade, run the command above and re-apply the three adaptations: the background token, muted comments, and the brighter red.
- Any future change of highlighting style needs the same contrast check against `--color-code-bg`.
