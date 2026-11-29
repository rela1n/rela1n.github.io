# Engineering portfolio

Run `npm run dev -- --background` to preview locally and `npm run build` to generate the static site.

## Project writeups

Add one Markdown file per project under `src/content/projects/`, such as `ground-station.md`. The frontmatter supplies the title and short summary for the homepage. The Markdown body becomes the report at `/projects/ground-station/`, available via **Read report**. A file with a blank body displays its summary alone. Use `featured: true` to put a project first and mark it with `*`.

The sample entries disappear when you add your first project.

~~~markdown
---
title: Project title
summary: What the project does and what you contributed.
featured: true
---

## What we did

Describe the goal, your role, and the result.

## How to run it

```sh
make test
```
~~~

## Press, publications, and CV

Edit `src/data/portfolio.ts`. Press and publication entries take a `title`, a `credit` with the source or citation, and an `href`. Each sample disappears when you add an entry to its section. Set `portfolio.cv` to the path of your CV relative to `public/`, such as `documents/cv.pdf`.
