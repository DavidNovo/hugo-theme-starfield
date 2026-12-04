# ADR-0001: Private posts are unlisted, not hidden

- **Status:** Superseded by [ADR-0008](0008-unlisted-pages-use-hugo-build-options.md)
- **Date:** 2026-11-22

## Context

The theme supports `private = true` in a page's front matter. It follows the convention of hugo-theme-console, the theme Starfield's structure is based on. In Console, and at first in Starfield, a private page was only filtered out of the section list (the Blog page).

That left a private page discoverable in several ways:

- **Sitemap:** Hugo's built-in sitemap listed every page, private ones included. Console fixes this with its own `sitemap.xml`. Starfield used the built-in one.
- **RSS:** Hugo's built-in RSS feeds (site, section and tag feeds) listed private pages. Neither theme filtered them.
- **Tag pages:** Hugo's generated `/tags/<tag>/` pages listed every page with that tag.
- **The page itself:** nothing told search engines not to index it, so any outside link was enough for it to show up in search results.

Leaving a page out of the sitemap does not stop it being indexed. A sitemap only suggests pages to crawl. The page itself has to say it should not be indexed, with a `noindex` robots meta tag.

## Decision

`private = true` makes a page **unlisted**:

1. **No indexing.** The page's `<head>` gets `<meta name="robots" content="noindex, nofollow">` (`layouts/_partials/head.html`).
2. **Left out of every list the theme renders:**
   - section and tag list pages (`layouts/list.html`, which already filtered them);
   - the sitemap (`layouts/sitemap.xml`, replacing Hugo's built-in one);
   - all RSS feeds (`layouts/rss.xml`, replacing Hugo's built-in one).
3. **Still published.** The page is built and reachable at its URL.

For content that must not be public, authors leave the page as `draft = true`, so it is never built.

## Alternatives considered

- **Copy Console's custom sitemap only.** Rejected: RSS, tag pages and direct links would still expose the page, and nothing would stop search engines indexing it.
- **Use Hugo's `build.list = 'never'` front matter.** It removes a page from every page collection at once. Rejected for now: authors would have to set it by hand on each page, and a theme cannot apply it based on `private` (cascade targets match paths and page kinds, not front-matter values). Authors can still add it themselves.
- **Do not publish private pages at all.** Rejected as the meaning of `private`, because `draft = true` already does this. Unlisted pages are useful for sharing a link without announcing the post.

## Consequences

- A private page does not appear anywhere the theme lists content, and search engines are told not to index it.
- **Private is not secret.** Anyone with the URL can read the page, and search engines that ignore `noindex` may still index it. The README says this.
- The theme now owns its `sitemap.xml` and `rss.xml`. Future changes to Hugo's built-in versions, such as new fields, will not reach the theme automatically. Check them when upgrading Hugo.
- If a tag is used only by private pages, its tag page is still generated but lists nothing. Nothing links to it. Hide such tags once the theme gets dedicated tag templates.
- Any new list, feed or template that ranges over pages must filter `Params.private` the same way, for example `where .Pages "Params.private" "!=" true`.
