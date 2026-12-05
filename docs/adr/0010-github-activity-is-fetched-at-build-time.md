# ADR-0010: GitHub activity is fetched at build time by a shortcode

- **Status:** Accepted
- **Date:** 2026-12-04

## Context

The user wants the Now page to show recent GitHub activity: their repositories created in the last two weeks, and their latest commits. Until now the theme never contacts the web while building.

GitHub's public API needs no login for public data. Tested on 2026-12-04 against the user's account: the repository list and a repository's commit list both came back without a login. GitHub allows 60 unauthenticated requests an hour per internet address.

Hugo can fetch a web address at build time with `resources.GetRemote`. Tested on Hugo 0.171.0:

- By default Hugo caches the reply and never expires it, so the shortcode puts the date in the cache key.
- A failed fetch, wrapped in `try`, prints a warning and the build still finishes. One repository returned "Conflict" for its commit list during testing, and was skipped. The cause is not known.
- A second media type with the `.json` suffix, which the JSON Feed originally added, made Hugo unable to recognise any fetched JSON. The JSON Feed now uses Hugo's built-in `application/json` type instead.

## Decision

1. **A `github` shortcode in the theme** fetches the data when the site is built and writes plain HTML. It makes no request unless a page uses it.
2. **It shows two lists:** the user's non-fork repositories created in the last `newRepoDays` days (default 14), and the latest `commits` commits (default 5) from their three most recently pushed non-fork repositories. A list with nothing to show is left out.
3. **No date limit on commits.** The user's activity comes in bursts, so a window would often show nothing.
4. **No login.** Only public data is used, and no token or other credential is stored in the theme, the site configuration or the content.
5. **A refresh at most once a day.** The cache key includes the date.
6. **A failed request leaves its list out, prints a warning and does not stop the build.**

## Alternatives considered

- **A script in the visitor's browser.** Rejected: it needs JavaScript, makes each visitor's browser contact GitHub, and spends the rate limit per visitor. The theme keeps its pages working without JavaScript.
- **A token to raise the rate limit.** Rejected for now: the limit is enough for a build, and a credential would need its own safe storage.
- **Commits limited to a date window.** Rejected: see Decision 3.
- **All repositories, ordered by last push.** Rejected: the user asked for new repositories and recent commits, to keep the list short.

## Consequences

- The page is as fresh as the last build. A host that rebuilds on every push keeps it current.
- A build needs network access to show these lists. Offline, the lists are left out and a warning is printed.
- A build makes up to four requests. Hosts whose build machines share an internet address may reach the 60-an-hour limit, which would need a token and a new decision.
- Hugo keeps GitHub's replies, which are public data, in its cache folder on the machine that builds.
- Commit titles appear as written, so what the user writes in them is public text on the page.
- Sites must not add a second media type with the `.json` suffix. The README says so.
- Hugo's `security.http` settings can restrict which addresses may be fetched. A site that tightens them must still allow `api.github.com`.
