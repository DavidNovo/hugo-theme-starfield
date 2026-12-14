# Hugo Theme: Starfield

A personal-site theme where the home page is an animated night sky. Each main page is a star; click one and the sky warps you to that page.

## Features

- **Starfield navigation:** the main pages are stars, taken from your site's main menu, with an optional position, colour and brightness for each.
- **Constellation lines that mean something:** a line joins two stars only when one page links to the other in its content. Lines draw themselves in on load, and soft pulses of light travel along them, in either direction, shading from one star's colour to the other. Hovering a star brightens its lines.
- **Warp transition:** clicking a star streaks the sky toward it and fades into the page in the star's colour.
- **Accessible by design:** the stars are real links, so the sky works with a keyboard, a screen reader and without JavaScript. With `prefers-reduced-motion` the sky holds still and clicks go straight to the page.
- **Light and modern:** no CSS framework. One small stylesheet (cascade layers, OKLCH colour tokens, nesting) and one script, both minified and fingerprinted by Hugo Pipes.
- **Fonts:** Exo 2 for text and Michroma for titles and labels, both under the SIL Open Font License and self-hosted in `static/fonts/` (about 52 KB), so no requests go to font services. Extended-Latin files (accented letters for Esperanto and most European languages, about 45 KB) load only on pages that use those letters. Override `--font-stack` and `--font-display` in `custom.css` to change them.
- **Readable:** every text colour meets WCAG AA contrast, code highlighting included.
- **A Blog sky:** the Blog page is a second sky where each post is a star, grouped into constellations by shared tags. The dated list is one click away.
- **Blog ready:** post pages, RSS, Open Graph and Twitter cards. A JSON Feed is available too, but your site has to turn it on. See [JSON Feed](#json-feed-optional).
- **Private by default:** a `robots.txt` blocks AI-training crawlers, with no setup. Search engines and AI search tools are still allowed. See [Blocking AI-training crawlers](#blocking-ai-training-crawlers).
- **GitHub activity:** an optional shortcode shows your new repositories and latest commits on any page, fetched when the site is built. See [GitHub activity](#github-activity-optional).

## Installation

Requires Hugo 0.158.0 or newer.

### As a Git submodule

From the root of your Hugo site:

```bash
git submodule add https://github.com/DavidNovo/hugo-theme-starfield.git themes/hugo-theme-starfield
```

Then set the theme in `hugo.toml`:

```toml
theme = "hugo-theme-starfield"
```

### Required: class-based code highlighting

The theme styles code blocks with an adapted Tokyo Night (Moon) palette. A theme can't switch this on for you, so add this to your site's `hugo.toml`:

```toml
[markup.highlight]
  noClasses = false
```

Without it, Hugo writes its default Monokai colours inline, and code blocks won't match the theme. See [ADR-0003](docs/adr/0003-code-highlighting-tokyo-night.md).

### As a Hugo module

```bash
hugo mod init github.com/<your-username>/<your-site>
hugo mod get github.com/DavidNovo/hugo-theme-starfield
```

```toml
[[module.imports]]
  path = "github.com/DavidNovo/hugo-theme-starfield"
```

## Configuration

```toml
[params]
  description = "Your site description"
  heroName = "Your Name"            # shown on the sky; defaults to the site title
  tagline = "A short line about you"
  warpDuration = 1100               # milliseconds

# The main pages are Hugo's standard main menu. Each entry is a star.
[[menus.main]]
  name = "Blog"
  pageRef = "/blog"
  weight = 10                       # menu order
  [menus.main.params]               # all optional
    color = "#9bb0ff"   # any hex colour
    mag = 1.4           # brightness, about 0.8 to 1.5
    x = 62              # % from the left
    y = 34              # % from the top
    type = "B · blue-white, like Rigel"   # second line on hover
```

Add one `[[menus.main]]` entry per main page. Because the stars are a normal Hugo menu, a site keeps its navigation if it switches to or from this theme.

**Every value in `[menus.main.params]` is optional.** A star without `x` and `y` is placed for you in a fixed pattern clear of the hero text, and one without `color` takes the next of the four stellar colours. With no main menu at all, the theme makes one star per top-level section and page.

Star names are always shown; hovering or focusing a star also shows its `type` line.

**Constellation lines follow your links.** When building the home page, Hugo looks in each star's page content for links to the other stars' pages, and draws a line between two stars when either links to the other. Links in the theme's own navigation, such as the HUD header, don't count. Add a link and a line appears; remove it and the line goes. For example, a link to your resume on the About page:

```markdown
See my [resume](/resume/) for the details.
```

With `prefers-reduced-motion`, the lines are drawn without animation. The page a star points to gets that star's colour in its header. Pages inside a star's section, such as blog posts, get the colour and a link back to the section.

### The HUD header

Every page except the home sky has the same header, in the HUD style:

- **Esc · Back to the sky**, a button in the same swept blade shape as the HUD menu. It turns crimson on hover and focus, and pressing Esc anywhere does the same. On phones it reads "◂ Sky".
- **A squared title plate** with the page's name, or for a post its section and title ("BLOG / POST TITLE").
- **The page's star colour** on the plate's edge, its dot, and a glowing line along the bottom of the header.
- On the Blog sky, the **find box** and the **Dated list** button.

It lives in `layouts/_partials/skybar.html`, with its styles in `assets/starfield/css/hud.css`.

### The Blog sky

The `blog` section's list page shows the posts as a sky:

- **Constellations come from tags.** Posts that share tags are grouped with Louvain community detection, and each constellation is named after its most common tag (two tags when they are about equally common). A post with no tags, or with no tag in common with another post, is a loose star.
- **Lines follow links**, as on the home sky: two posts are joined when either links to the other in its content. Links between constellations are drawn faint and dashed.
- **Brightness shows how recent a post is**, and colour shows its constellation.
- Hover or focus a star for its title, date and tags. Drag to pan, scroll or pinch to zoom, press `/` to find a post or tag, and click a star to warp into the post. Esc goes back to the home sky.
- **The dated list** is one click away ("Dated list" in the top bar, or `/blog/#list`). It is plain HTML, so it is what screen readers, search engines and visitors without JavaScript get.

Write links between posts as site paths, for example:

```markdown
More on this in [warp math](/blog/warp-math-flying-into-a-star/).
```

Tag names come from Hugo's taxonomy. To show a tag differently, give its term page a title, for example `content/tags/ai/_index.md` with `title = 'AI'`.

The constellation colours are the `--sky-constellations` token (hex colours, used in order), and loose stars use `--sky-loose`; override them in `custom.css`.

### Archives

Like many Hugo themes, Starfield fills in any page whose front matter sets `layout = 'archives'`. Add a page with front matter only:

```toml
# content/archives.md
+++
title = 'Archives'
layout = 'archives'
description = 'Every post, by year.'   # optional
+++
```

It lists every post in the site's main sections, newest first, under year headings. The main sections are Hugo's `mainSections` setting; if a site doesn't set it, Hugo uses the section with the most pages, usually the blog. To list every page instead, set `showAllPagesInArchive = true` under `[params]` (the same name other themes use). Unlisted pages and the archive page itself are never listed. Any text in the page appears above the list. When a site has an archive page, the Blog sky links to it: an **Archive** button next to **Dated list** in the header, and a "Full archive, by year" link at the end of the dated list.

### Unlisted posts

To publish a post without listing it anywhere, use Hugo's own build option in its front matter:

```toml
+++
title = 'For people with the link'
build = { list = 'never' }
+++
```

Hugo then leaves the page out of every page collection: the Blog list and sky, the archive, tag pages, its sitemap and its RSS feeds. The theme adds `<meta name="robots" content="noindex, nofollow">` to the page, so search engines leave it out of results. See [ADR-0008](docs/adr/0008-unlisted-pages-use-hugo-build-options.md).

Unlisted is not secret: the page is still published, and anyone with its URL can read it. To keep a post off the site entirely, leave it as `draft = true`.

### Blocking AI-training crawlers

The theme ships `static/robots.txt`. Hugo copies a theme's static files into every site, so your built site has `/robots.txt` with no setup. You won't find the file in your own site's folder. It is added when the site is built.

It does three things:

- **Blocks nine crawlers that collect AI-training data:** GPTBot, ClaudeBot, anthropic-ai, Google-Extended, Applebot-Extended, CCBot, Bytespider, meta-externalagent and cohere-training-data-crawler.
- **Allows everyone else,** including Google, Bing and the AI search crawlers, so your site can still be found and cited.
- **States `Content-Usage: train-ai=n` for every crawler.** This line comes from an IETF draft that is still being written, so support varies.

This is a request, not enforcement. A crawler that ignores `robots.txt` can still copy your content, and it cannot undo anything already collected. The crawler list also goes out of date. The community-maintained [ai.robots.txt](https://github.com/ai-robots-txt/ai.robots.txt) list is a good place to check for new names.

**To turn it off or change it,** add your own `static/robots.txt` to your site. Your file replaces the theme's, so write the whole file, including any `Sitemap:` line you want. See [ADR-0009](docs/adr/0009-block-ai-training-crawlers-by-default.md).

### JSON Feed (optional)

This section describes how to turn on the **JSON Feed**. It works differently from the RSS feed.

- **RSS is on automatically.** Hugo builds `/index.xml` for every site, and the theme links to it in the page `<head>`. You do nothing.
- **The JSON Feed is off until your site turns it on.** The theme supplies the template, but a theme can't switch on an output format for your site. Without the setting below, there is no `/feed.json`.

The two feeds do the same job. They list your posts for feed readers and scripts, and the only difference is the file format: RSS is XML and JSON Feed is JSON. Most readers don't need both. The JSON Feed is easier for your own scripts to read.

**To turn it on,** add this to your site's `hugo.toml`:

```toml
[outputs]
  home = ['html', 'rss', 'jsonfeed']
```

Keep `'rss'` in the list. Setting `[outputs]` replaces Hugo's default list, so leaving `'rss'` out removes the RSS feed.

The feed is at `/feed.json`. It lists your blog posts only, newest first, with the full text and tags of each post. The home page gets a `<link rel="alternate">` so feed readers can find it. Posts marked `draft = true` are left out of a normal build.

### GitHub activity (optional)

The `github` shortcode lists your new GitHub repositories and your latest commits. Add it to any page, for example the Now page:

```markdown
{{< github user="DavidNovo" newRepoDays="14" commits="5" >}}
```

It shows up to two lists:

- **New repositories:** your repositories created in the last `newRepoDays` days (default 14), each with its description and a link. Forks are left out.
- **Recent commits:** your latest `commits` commits (default 5), newest first, each with its repository and date. They come from your three most recently pushed repositories that have commits (empty ones are skipped). There is no date limit, because activity comes in bursts and a time window would often be empty.

A list with nothing to show is left out, so the page never shows an empty heading.

**How it works.** The site fetches the data from GitHub's public API when you build it. Visitors' browsers never contact GitHub, and the page needs no JavaScript. This means:

- **The lists are only as fresh as your last build.**
- **No login is used.** Only public data appears, and GitHub allows 60 requests an hour per internet address. A build needs up to four. Hugo asks at most once a day: it keeps GitHub's replies in its cache folder and the shortcode includes the date in the cache key.
- **If GitHub can't be reached,** or won't list a repository's commits, the build prints a warning, leaves out what it couldn't fetch and still finishes.
- **A token is not supported.** Never put one in `hugo.toml` or a page.

A site that doesn't use the shortcode makes no request to GitHub. See [ADR-0010](docs/adr/0010-github-activity-is-fetched-at-build-time.md).

Don't add another media type with the `.json` suffix to your site. Hugo then can't recognise JSON it fetches from the web, and the shortcode stops working.

### New pages

`hugo new content contact/index.md` (or `contact.md`) creates a draft page with its title taken from the file name ("Contact") and an empty `description`. Commented-out lines show how to use the HUD layout or make the page unlisted. The theme's `archetypes/default.md` does this; if your site has its own `archetypes/default.md` (`hugo new site` creates one), delete it so the theme's is used.

### New posts

Posts are flat files in `content/blog/`, named with the date first and then the title in lowercase with hyphens, so they sort in date order:

```
content/blog/
├── _index.md
├── 2026-11-18-warp-math-flying-into-a-star.md
└── 2026-11-20-publish-on-your-own-site-first.md
```

Hugo reads the post's date from the file name and uses the rest of the name as the URL (`/blog/warp-math-flying-into-a-star/`). Add this to your site's `hugo.toml` (a theme can't set it for you):

```toml
[frontmatter]
  date = [':filename', ':default']
```

The theme ships an archetype for the `blog` section that takes the title from the file name:

```bash
hugo new content blog/2026-11-23-my-first-post.md
```

This creates the file as a draft with `title = 'My first post'`. Preview drafts with `hugo server -D`, and set `draft = false` to publish. To change the template, add your own `archetypes/blog.md` to your site.

#### Optional: a shorter URL with `slug`

A long title makes a long URL. To give one post a shorter URL without renaming its file, set `slug` in its front matter. The new post template includes it as a commented-out line:

```toml
+++
title = 'Triaging 400 dependency findings in a week'
slug = 'triaging-findings'
+++
```

The file keeps its name, `2025-11-30-triaging-400-dependency-findings-in-a-week.md`, so it still sorts by date and keeps its date, but the post lives at `/blog/triaging-findings/`. Use lowercase letters, numbers and hyphens. Links to the post from other posts must use the new URL. Changing a slug after publishing breaks old links to the post; add `aliases = ['/blog/old-url/']` to keep them working.

Images can go in your site's `static/images/` and be linked as `/images/name.png`.

### Real star colours

| Type | Example | Colour |
|---|---|---|
| B, blue-white | Rigel | `#9bb0ff` |
| A, white | Vega | `#cad7ff` |
| F, yellow-white | Procyon | `#f8f7ff` |
| G, yellow-white | the Sun | `#fff4ea` |
| K, orange | Arcturus | `#ffd2a1` |
| M, red-orange | Antares | `#ffcc6f` |

## HUD layout

Any page can use a sci-fi console look by adding `layout = 'hud'` to its front matter:

```toml
+++
title = 'About'
description = 'Who I am and what I work on.'   # shown in the brief panel
layout = 'hud'
plate = ['David Novogrodsky', 'Engineer']      # optional: lines on the info plate
+++
```

The title becomes the heading, the description the brief panel, and the site's stars the menu (with this page selected). The content goes in the main panel. The page has the same HUD header as the rest of the site, and Esc returns to the sky. It uses the site fonts. See [ADR-0005](docs/adr/0005-hud-layout-for-about.md).

#### Portrait card (optional)

A HUD page can show a picture or graphic in its side panel, framed as a "Personnel record" card, in place of the star emblem. It's a simple placeholder for a photo of you, an avatar or any other image. Add it to the page's front matter:

```toml
portrait = '/images/about-portrait.jpg'
portraitAlt = 'Short description of the picture, for screen readers'
```

- **Where the file goes:** `static/images/` in your site, linked by site path as above. The example site's About page uses `exampleSite/static/images/about-portrait.jpg`.
- **Shape:** portrait, **4:5** (width : height). Other shapes are cropped to 4:5 from the centre, so keep the face or subject in the middle.
- **Size:** **480 × 600 pixels**. The card shows the picture at about 250 × 310 pixels, so 480 × 600 stays sharp on high-density (Retina) screens. Smaller than 400 × 500 looks soft; larger than 960 × 1200 only adds download weight.
- **Format and weight:** JPG for photos, PNG or SVG for graphics, WebP for either. Aim for under 100 KB; a 480 × 600 JPG at quality 85 is about 40–50 KB.
- **Alt text:** always set `portraitAlt`, describing what the picture shows. Without it the image is announced only as "Portrait".
- **Layout:** on wide screens the card sits in the right-hand panel above the info plate. Below 860 pixels wide it moves under the page text. Leave `portrait` out and the panel shows the page's star emblem as before.

## Custom styles

Add `assets/css/custom.css` to your site. The theme's styles sit in CSS cascade layers, so anything in your file wins without needing more specific selectors. Override the **role tokens**:

```css
:root {
  --color-bg: oklch(14.5% 0.022 285);        /* page and sky */
  --color-surface: oklch(21.5% 0.045 275);   /* panel */
  --color-surface-low: oklch(17.5% 0.032 280);
  --color-border: oklch(33% 0.05 270);
  --color-code-bg: oklch(13% 0.02 280);      /* code blocks */
  --color-text: oklch(95% 0.022 290);
  --color-text-muted: oklch(74% 0.03 285);
  --color-link: oklch(85% 0.11 222);
  --color-focus: oklch(85% 0.11 222);
  --sky-star: oklch(95% 0.022 290);          /* background stars on the canvas */
  --sky-constellations: #9bb0ff, #ffd2a1, #ff9f7a, #a8e6d9, #cad7ff, #ffcc6f;   /* Blog sky, hex only */
  --sky-loose: #e6e4f5;                       /* Blog sky: posts outside any constellation */
  --font-stack: "Exo 2", system-ui, sans-serif;
  --font-display: "Michroma", system-ui, sans-serif;
  --page-width: 44rem;
}
```

Keep text colours solid (no opacity) and at least 4.5:1 against `--color-surface`. See [ADR-0002](docs/adr/0002-colour-tokens-and-readability.md).

Override `layouts/_partials/header.html` in your site to add code to `<head>`, and `static/favicon.svg` to replace the icon.

## Theme layout

```
archetypes/blog.md       # template for new posts (flat file, TOML)
archetypes/default.md    # template for every other new page (TOML)
layouts/
├── baseof.html          # page shell: sky backdrop, header, content, footer
├── home.html            # the sky
├── home.jsonfeed.json   # the JSON Feed of blog posts (a site turns it on, see above)
├── single.html          # plain pages (About, Resume, Now)
├── list.html            # section, tag and other list pages
├── blog/list.html       # the Blog sky (posts as stars) and the dated list
├── blog/single.html     # blog posts, with date
├── hud.html             # HUD layout (layout = 'hud')
├── archives.html        # archive by year (layout = 'archives')
├── 404.html
├── _markup/             # render hooks: headings, links, images, tables
├── _shortcodes/         # github: new repositories and recent commits, fetched at build time
└── _partials/           # head, header (hook), skybar, footer, favicon, scripts, post-sky,
                         # stars (the home sky's stars), page-title (title fallback)
assets/starfield/
├── css/starfield.css   # theme styles (tokens, sky, pages)
├── css/syntax.css      # code highlighting: Tokyo Night (Moon), adapted
├── css/hud.css         # HUD layout components
├── js/sky.js           # home sky, backdrop, warp
└── js/blog-sky.js      # the Blog sky
static/robots.txt        # blocks AI-training crawlers; a site's own static/robots.txt replaces it
hugo.toml                # defines the jsonfeed output format; sites enable it with [outputs]
```

## Design decisions

Significant decisions are recorded as Architecture Decision Records in [`docs/adr/`](docs/adr/README.md).

## Example site

```bash
cd exampleSite
hugo server --themesDir ../..
```

Then open http://localhost:1313. The example site's config and content live in `exampleSite/`. Its 15 sample posts (realistic titles and tags; the body text is a passage of Cicero's *De finibus*, 1.10.32–33, the source of lorem ipsum, translated into Esperanto) fill the Blog sky with three constellations and two loose stars.

`/stress-test/` is an unlisted page of awkward Markdown (wide tables, column alignment, code with and without a language, long lines, nested lists, footnotes). Check it after changing the theme's styles. `/stress-test-hud/` has the same content in the HUD layout; keep the two in step.

## Credits

The theme's structure follows [Console](https://github.com/mrmierzejewski/hugo-theme-console) by Marcin Mierzejewski (MIT).

Code highlighting adapts the Tokyo Night colour scheme, Moon variant, through Hugo's `tokyonight-moon` Chroma style ([ADR-0003](docs/adr/0003-code-highlighting-tokyo-night.md)).

Fonts are Exo 2 and Michroma, both under the SIL Open Font License (licences in `static/fonts/`).

## Questions and issues

For questions or bug reports, use [GitHub Issues](https://github.com/DavidNovo/hugo-theme-starfield/issues).

This theme was written with AI assistance under my direction. See the [AI Diligence Statement](DILIGENCE.md) for how, and what was checked.

## License

MIT. See [LICENSE](LICENSE).
