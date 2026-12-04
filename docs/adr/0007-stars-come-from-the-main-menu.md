# ADR-0007: The home sky's stars come from Hugo's main menu

- **Status:** Accepted
- **Date:** 2026-12-01
- **Amends:** [ADR-0002](0002-colour-tokens-and-readability.md), [ADR-0004](0004-constellation-lines-follow-links.md), [ADR-0005](0005-hud-layout-for-about.md) (where they read the stars from)

## Context

The home sky has one star per main page. Until now each site listed them in a theme-specific format, `[[params.stars]]`, with a name, URL, colour, brightness, position and hover line.

Two things showed the problem:

- **The theme was tested against the Hugo Basic Example** (the last content commit of `gohugoio/hugoBasicExample`). That site has no `params.stars`, so the home page was an empty sky with no links. Every "Back to the sky" button led to a dead end.
- **`params.stars` duplicates something Hugo already has.** Menus are Hugo's standard way to say "these are the main pages". A theme-specific list means a site switching to this theme must rewrite its navigation, a site switching away loses it, and Hugo's menu features (`pageRef`, `weight`, active-page detection) can't be used.

Hugo menu entries can carry their own `params`, which holds the star-specific values without inventing a new format. This was checked on Hugo 0.170.1.

The theme has exactly one user: the user's own site. There are no other configs to keep working.

## Decision

1. **The stars come from `menus.main`.** Each menu entry is a star, in `weight` order, and its link comes from `pageRef` (or `url`).
2. **Star-specific values are optional params on the entry:**

   ```toml
   [[menus.main]]
     name = 'About'
     pageRef = '/about'
     weight = 20
     [menus.main.params]
       color = '#fff4ea'
       x = 31
       y = 27
       mag = 1.05
       type = 'G · yellow-white, like the Sun'
   ```

3. **Missing values are filled in.** A star without `x` and `y` is placed in a fixed sunflower pattern around (58%, 40%), clear of the hero text in the lower left, so the sky is the same on every visit. A star without `color` takes the next of the four stellar colours (B, G, K, M), with a matching `type`. A star without `mag` gets a brightness that falls off gently down the list.
4. **With no main menu, the theme makes one star per top-level section and page**, leaving out private pages. A site with no configuration still gets a working sky.
5. **`params.stars` is no longer read.** Supporting both formats would only matter for other sites, and there are none. The theme and the site's config change together.
6. **One partial, `_partials/stars.html`, builds the list.** The home sky (`home.html`), the HUD header (`skybar.html`) and the HUD layout's menu (`hud.html`) all use it, so they can't disagree.

## Alternatives considered

- **Keep `params.stars` as the only source.** Rejected: any site without it gets a dead-end home page, and the navigation is locked to this theme.
- **`params.stars` first, menu as a fallback.** Rejected: it keeps the non-standard format as the main one and makes a site configure its navigation twice.
- **Menu first, with `params.stars` still read for older configs.** Built first, then rejected by the user: there are no older configs, and keeping the code would be maintenance with no benefit.
- **Auto-generated stars only (from sections).** Rejected: a site couldn't choose which pages are stars, their order, or their placement.

## Consequences

- Both `exampleSite/hugo.toml` and the user's site's `hugo.toml` list their four stars as `[[menus.main]]` entries with the same values as before. On the user's Mac, every page of both sites built byte-for-byte identical before and after the change.
- A site's main menu now also works with other Hugo themes, and theirs works with this one.
- A menu entry without params still becomes a star, so a plain menu is enough to get started. Hand placement is optional decoration.
- Any future change to how stars are configured changes the theme and the site's config together, with no compatibility layer.
- ADR-0002, ADR-0004 and ADR-0005 mention `params.stars` as the source of star colours, of the stars to join with lines, and of the HUD menu. Those decisions still stand; the stars now come from `menus.main` instead.
- The README's Configuration section documents `menus.main`.
