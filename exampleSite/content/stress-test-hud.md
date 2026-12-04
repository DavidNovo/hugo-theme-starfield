+++
title = 'Markdown stress test (HUD)'
description = 'Awkward Markdown in one place, for checking the theme after changes.'
layout = 'hud'
build = { list = 'never' }
+++

This page is for testing the theme, not for reading. It collects the Markdown that
real posts rarely use but that should still look right. It is unlisted: it stays out
of every list, the sitemap and the feeds. Open it at `/stress-test-hud/`.

This copy uses the HUD layout. The same content in the plain layout is at `/stress-test/`; keep the two in step.

## Headings

### Third level

#### Fourth level

##### Fifth level

###### Sixth level

## Tables

A small table:

| Name  | Age |
|-------|-----|
| Bob   | 27  |
| Alice | 23  |

Column alignment, with inline Markdown in the cells:

| Left        | Centre      | Right |
|:------------|:-----------:|------:|
| *italics*   | **bold**    | `code` |
| [a link](/) | ~~struck~~  | 1,024 |
| plain       | plain       | 3.14  |

A wide table, which should scroll inside its own box on a phone:

| Library     | Version | Licence    | Group                     | Artifact                      | Scope   | Notes                                      |
|-------------|---------|------------|---------------------------|-------------------------------|---------|--------------------------------------------|
| Spring Boot | 3.5.x   | Apache-2.0 | org.springframework.boot  | spring-boot-starter-web       | compile | Brings Tomcat, Jackson and Spring MVC      |
| JUnit       | 5.12.x  | EPL-2.0    | org.junit.jupiter         | junit-jupiter                 | test    | The engine and the API in one dependency   |

## Code

A fenced block with a language:

```java
record Point(int x, int y) {
    Point {
        if (x < 0 || y < 0) throw new IllegalArgumentException("negative");
    }
}
```

A fenced block with no language:

```
$ hugo server -D --noHTTPCache --disableFastRender
Web Server is available at http://localhost:1313/
```

A block indented with four spaces:

    <!doctype html>
    <html lang="en">
      <body><p>Test</p></body>
    </html>

A very long line, which should scroll sideways inside the block:

```text
INFO 2026-12-01T12:00:00Z o.s.b.w.e.tomcat.TomcatWebServer : Tomcat started on port 8080 (http) with context path '/' and a very long trailing message that keeps going
```

Inline `code` inside a sentence, and a `very.long.fully.qualified.ClassNameThatShouldWrapOrScroll` reference.

## Lists

1. First item
2. Second item, with a nested list:
   - Fruit
     - Apple
     - Orange
   - Dairy
3. Third item

- [x] A done task
- [ ] An open task

## Quotes

> A quote without attribution. You can use **Markdown** inside it.

> Don't communicate by sharing memory, share memory by communicating.
>
> — Rob Pike[^1]

## Other elements

A horizontal rule follows.

---

A long unbroken string: https://example.com/a/very/long/path/that/goes/on/and/on/without/any/spaces/to/break/it/up/at/all

[^1]: From a talk at Gopherfest, November 18, 2015.
