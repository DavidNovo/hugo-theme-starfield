# ADR-0009: The theme blocks AI-training crawlers by default, with a static robots.txt

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

The user wants the sites built on this theme to respect their readers' and authors' privacy: content should stay out of AI training data unless the site owner chooses otherwise. Protection that a site must switch on does not do that, so it has to be on by default and need an action to turn off.

`personal-site-improvements.md` sets out the layers. This decision covers the first: a `robots.txt` that blocks the training crawlers and allows everything else, including search and AI-search crawlers, so the site can still be found and cited. It adds one line, `Content-Usage: train-ai=n`. That line comes from an IETF draft, so support varies.

The first design was a `layouts/robots.txt` template that Hugo builds when a site sets `enableRobotsTXT = true`. Tested on Hugo 0.171.0, a theme cannot switch that setting on for the site, and a theme's `[outputs]` setting is not applied either. The template therefore stayed off until each site opted in.

A robots.txt is not enforcement. Crawlers that ignore it can still copy the content, and it cannot undo anything already collected.

## Decision

1. **The theme ships `static/robots.txt`.** Hugo copies a theme's static files into every site's output, so any site that uses the theme gets the file with no setup.
2. **The file blocks nine training crawlers by name:** GPTBot, ClaudeBot, anthropic-ai, Google-Extended, Applebot-Extended, CCBot, Bytespider, meta-externalagent and cohere-training-data-crawler. Every other crawler is allowed, and `Content-Usage: train-ai=n` is stated for all.
3. **A site opts out by adding its own `static/robots.txt`.** A site's static file replaces the theme's. Tested on `personal-site`.
4. **The crawler list is fixed in the theme file.** There is no `[params]` override.
5. **The file has no `Sitemap:` line.** A static file cannot know the site's address.

## Alternatives considered

- **A `layouts/robots.txt` template with `enableRobotsTXT = true` in the site config.** Rejected: it is off until each site opts in, which is the opposite of the goal. It would have allowed a configurable list and a `Sitemap:` line.
- **Theme-level config that sets `enableRobotsTXT` or `[outputs]`.** Rejected: tested, and Hugo does not apply either.
- **Opt-in only.** Rejected: protection that needs an action to switch on is not a default.
- **Block every crawler.** Rejected: it would remove the site from Google and from AI search results.

## Consequences

- Any site that uses the theme blocks AI-training crawlers unless its owner adds a `static/robots.txt`. Other people's sites would inherit this policy if the theme is published.
- The file is not in `personal-site`'s own folder. It appears at `/robots.txt` in the built site.
- A site that wants a different list, or a `Sitemap:` line, must write the whole file itself.
- The crawler list goes stale. Check it against the community list at `github.com/ai-robots-txt/ai.robots.txt` before each release.
- The theme's README must explain the default and the opt-out. This is not written yet.
- Googlebot, and the AI search crawlers such as `OAI-SearchBot`, `Claude-SearchBot` and `PerplexityBot`, stay allowed.
