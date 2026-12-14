# ADR-0011: The github shortcode skips empty repositories

- **Status:** Accepted
- **Date:** 2026-12-14
- **Amends:** [ADR-0010](0010-github-activity-is-fetched-at-build-time.md) (Context, the "Conflict" note; Decision 2, which repositories give commits)

## Context

ADR-0010 noted that one repository returned "Conflict" for its commit list during testing, and that the cause was not known.

The cause: the repository, `TheNightSky`, is empty. It has no commits, and its `size` in GitHub's repository list is 0. GitHub's REST API answers `409 Conflict` with the message "Git Repository is empty." when asked for the commits of an empty repository ([GitHub Docs](https://docs.github.com/en/rest/guides/using-the-rest-api-to-interact-with-your-git-database)). Hugo reports this as `failed to fetch remote resource … : Conflict`, and the shortcode turned it into a build warning.

The warning stopped on 2026-12-07 without a change to the theme. The shortcode asks for commits from the three most recently pushed repositories, and two new repositories pushed `TheNightSky` down to fourth. Any new empty repository would bring the warning back.

Hugo's documentation does not give the HTTP status of a failed fetch, so telling a 409 apart from other failures would mean matching the error text.

## Decision

1. **Commits come from the three most recently pushed non-fork repositories whose `size` is above 0.** An empty repository is never asked for its commits, and the next repository with commits takes its place.
2. **Other failed requests still print a warning,** as ADR-0010 Decision 6 says.
3. **The New repositories list is unchanged.** A new empty repository still appears there, because it is a new repository.

## Alternatives considered

- **Fetch as before and ignore an error whose text contains "Conflict".** Rejected: it depends on the wording of Hugo's error message, the empty repository still takes one of the three places, and the request is still made.
- **Both checks.** Rejected: more code, and it still depends on the error text.
- **No code change; record the cause only.** Rejected by the user: the empty repository should not show as an error.

## Verification

- A scratch site, pointed at a local fake of GitHub's API with one empty repository that answers 409: before the change, the build printed the "Conflict" warning and showed commits from two repositories. After it, no warning, the empty repository was not requested, and commits came from three repositories.
- The live site was built with the change on 2026-12-14 (theme commit `fa79f1c`) with no warnings.

## Consequences

- GitHub's `size` is the repository size in kilobytes, not a documented "empty" flag. A very new, very small repository may report 0 for a while and be skipped until GitHub updates it. This has not been checked.
- The example site's Now page now uses the shortcode, for Hugo's own organization `gohugoio`, so every build of the example site makes up to four requests to GitHub.
