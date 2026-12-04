# ADR-0006: Blog posts are flat, date-first files; pictures go in a shared folder

- **Status:** Accepted
- **Date:** 2026-11-23

## Context

The theme first gave each blog post its own folder (a Hugo page bundle): `content/blog/warp-math/index.md`, with any pictures beside it. The archetype created posts that way.

The user does not want a folder per post. They want:

- one file per post, in a single, relatively flat `content/blog/` folder;
- the date at the start of the file name, as `YYYY-MM-DD`, so the files sort in date order on disk;
- the rest of the file name to match the post's title.

They expect posts to be light on pictures: mostly text and code.

## Decision

1. **Each post is one Markdown file directly in `content/blog/`**, named with the date first and then the title in lowercase with hyphens:

   ```
   content/blog/2026-11-18-warp-math-flying-into-a-star.md
   ```

2. **The date comes from the file name.** Each site sets this in its `hugo.toml` (a theme cannot set it for a site):

   ```toml
   [frontmatter]
     date = [':filename', ':default']
   ```

   Hugo then takes the date from the name and uses the rest of the name as the URL: `/blog/warp-math-flying-into-a-star/`. Posts have no `date` line in their front matter, so the date is kept in one place.

3. **A post may set `slug`** to get a shorter URL without renaming its file. The archetype includes it as a commented-out line.

4. **Pictures go in a shared folder, `static/images/`**, and posts link to them by site path, for example `![The warp effect](/images/warp-streaks.png)`. There is no per-post folder for pictures.

5. **The archetype is a flat file**, `archetypes/blog.md`. `hugo new content blog/2026-11-23-my-post.md` creates a draft whose title comes from the file name ("My post").

## Alternatives considered

- **Page bundles (a folder per post).** Keeps each post's pictures beside it and allows Hugo's image processing. Rejected: the user does not want the subfolders, and posts will rarely have pictures.
- **Date-only file names** (`2026-11-23.md`). Rejected: two posts on the same day would collide, and every URL would be just a date.
- **Date in the front matter only.** Rejected: the files would not sort by date on disk.

## Consequences

- `content/blog/` lists posts in date order, one file each.
- URLs come from titles, so long titles make long URLs. `slug` shortens one when needed. Changing a published post's file name or slug changes its URL; add `aliases = ['/blog/old-url/']` to keep old links working.
- Links between posts use the URL from the name, for example `/blog/warp-math-flying-into-a-star/`.
- Pictures in `static/images/` are copied as they are. Hugo cannot resize them or convert them to WebP, because that needs page resources or `assets/`. With few pictures this does not matter; if it starts to, pictures can move to `assets/images/` and be processed from there.
- One shared folder has no structure of its own. Starting a picture's name with its post's date, such as `2026-11-18-warp-streaks.png`, keeps it next to its post when sorted.
- If a post ever needs several pictures, that one post can still become a page bundle. Hugo allows both forms in the same section.
- Both `exampleSite` and the user's site use this layout. A new site using the theme must add the `[frontmatter]` setting itself; the README says so.
