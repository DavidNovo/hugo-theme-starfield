# ADR-0004: Constellation lines follow real links between pages

- **Status:** Accepted, amended by [ADR-0007](0007-stars-come-from-the-main-menu.md)
- **Date:** 2026-11-23

## Context

Animated constellation lines were added between the page stars. At first they joined the stars in the order they were listed in `params.stars` (or in an optional `params.constellation` order), closing the figure. That made a pleasing shape, but the lines meant nothing: none of the four pages (Blog, About, Resume, Now) link to one another.

The user wants the sky to tell the truth about the site: a line should mean "these pages are connected".

## Decision

1. **A line joins two stars only when one page links to the other in its content.** Either direction is enough, and each pair is drawn once.
2. **Hugo works out the links at build time.** In `layouts/home.html`, for each star the theme renders that page's `.Content` and searches it for an `href` to each other star's URL. It accepts a relative or absolute URL, with or without a trailing slash, quoted or not. The matches go on the star's link as `data-links="resume now"`.
3. **Only content links count.** Theme navigation (the "Back to the sky" bar, the "/ Blog" breadcrumb, the footer) is outside `.Content`, so it never creates a line. For a section page such as Blog, `.Content` is its `_index.md` text, not the generated list of posts.
4. **`sky.js` draws the lines from `data-links`.** The drawing is unchanged: lines draw in on load, pulses travel along them in either direction, a star's lines brighten when it is hovered or focused, and the lines are static under `prefers-reduced-motion`.
5. **The `params.constellation` setting is removed.** The shape now comes from the content.

Also in this change, **star names are always visible**. Only the star-type line (for example "B · blue-white, like Rigel") waits for hover or focus. This also removes the separate touch-screen rule, which only existed to show names without hover.

## Consequences

- With the current content there are **no lines**: none of the four pages link to each other. Lines appear as soon as real links are written, for example About linking to Resume.
- Links to blog posts, or from blog posts, draw nothing, because posts are not stars. If posts ever appear in the sky, the same rule can extend to them.
- The check is a text search of rendered HTML. A link written in an unusual form, such as one built by a shortcode with a different URL shape, may be missed. Ordinary Markdown links are found.
- Each star's page is rendered while building the home page. With four stars, the cost is negligible.
