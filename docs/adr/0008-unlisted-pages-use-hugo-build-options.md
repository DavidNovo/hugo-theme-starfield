# ADR-0008: Unlisted pages use Hugo's build options, not a theme flag

- **Status:** Accepted
- **Date:** 2026-12-01
- **Supersedes:** [ADR-0001](0001-private-posts-are-unlisted.md)

## Context

ADR-0001 made `private = true` the way to publish a page without listing it. That flag is theme-specific: it came from hugo-theme-console, and Hugo itself doesn't know it. To make it work, the theme had to:

- filter `Params.private` in every template that lists pages (the section list, the Blog sky, the archive, the home sky's fallback stars);
- replace Hugo's built-in sitemap and RSS templates with its own copies, each one line different;
- add the `noindex` robots tag.

ADR-0001 considered Hugo's own option, `[build] list = 'never'`, and rejected it because a theme can't set it automatically from `private`. Since then the user decided the theme should follow Hugo's conventions wherever Hugo has one (see ADR-0007), and that the theme keeps no compatibility with older formats, because the user's own site is its only user.

Tested on Hugo 0.170.1 with Hugo's built-in templates. A page with `[build] list = 'never'`:

- is still rendered at its URL;
- is left out of every page collection: `site.RegularPages`, a section's `.Pages`, tag pages;
- is left out of Hugo's built-in sitemap;
- is left out of Hugo's built-in RSS feeds (site, section and tag).

Templates can read the setting as `.Params.build.list`.

## Decision

1. **Unlisted pages use Hugo's build option:**

   ```toml
   +++
   title = 'For people with the link'
   [build]
     list = 'never'
   +++
   ```

2. **The theme no longer reads `private`.** Every `Params.private` filter is removed; Hugo's collections already leave unlisted pages out.
3. **The theme's own `sitemap.xml` and `rss.xml` are deleted.** Sites get Hugo's built-in sitemap and feeds, which already leave unlisted pages out.
4. **The theme still adds `<meta name="robots" content="noindex, nofollow">`** to a page whose `build.list` is `never` (`_partials/head.html`). Hugo has no built-in equivalent: leaving a page out of the sitemap doesn't stop search engines indexing it if someone links to it.
5. **The blog archetype** no longer has `private = false`. It has the build option as a commented-out example.

## Alternatives considered

- **Keep `private = true` (ADR-0001).** Rejected: it is theme-specific, needs a filter in every list template, and forces the theme to maintain its own sitemap and RSS templates.
- **Accept both `private` and `build.list`.** Rejected: there are no other sites to stay compatible with, and two ways to do one thing means every template filters twice.
- **`[build] list = 'local'`.** Rejected for this purpose: the page would still appear in its own section's list, which is where readers would find it.
- **`[sitemap] disable = true` on its own.** Rejected: it only affects the sitemap; the page would still be in lists and feeds.

## Consequences

- One Hugo-standard setting covers lists, tag pages, the archive, the sitemap and the feeds. New templates need no special filter: anything that ranges over Hugo's page collections leaves unlisted pages out automatically.
- The theme no longer owns a sitemap or RSS template, so improvements to Hugo's built-in ones reach the site on upgrade. ADR-0001's consequence about checking them when upgrading Hugo no longer applies.
- The `exampleSite` stress-test page uses `[build] list = 'never'`. Its sitemap and feeds list the same pages as before; only their formatting changed, to Hugo's own.
- `Page.GetPage` and `Site.GetPage` still find unlisted pages, so a template that looks a page up by path can link to it. That's Hugo's documented behaviour and is what an unlisted page is for.
- Four lorem ipsum drafts in the user's site still have `private = false`. Hugo ignores it, and those drafts will be deleted when real posts exist.
- **Unlisted is not secret,** as before: anyone with the URL can read the page. For content that must not be public, use `draft = true`.
