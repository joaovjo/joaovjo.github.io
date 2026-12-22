# Blog Content

Place Markdown articles inside the locale folder:

- `pt-BR/<slug>.md` -> published at `/blog/<slug>/`
- `en/<slug>.md` -> published at `/en/blog/<slug>/`

## Frontmatter schema

```yaml
---
title: "Post title"
description: "Short summary used in listings, meta description, and RSS."
date: "2026-01-15"
updated: "2026-01-20" # optional
tags:
  - "PHP"
  - "Backend"
draft: false # optional; drafts are ignored in production builds
---
```

Write the article body below the closing `---` using standard Markdown (tables, strikethrough, task lists, autolinks, and fenced code blocks are supported). Headings `##` (`h2`) and `###` (`h3`) are automatically extracted into the table of contents.
