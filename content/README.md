# Blog content

Posts live in `content/blog/<slug>.md`. The slug is the URL: `/blog/<slug>`.

## Auto-publishing

Every post has a `date:`. A build only includes posts dated today or earlier
(India time), so future-dated posts form a queue. `.github/workflows/daily-publish.yml`
redeploys production at 06:00 IST on days that have a post scheduled, which is
what makes the next post go live. It needs the `VERCEL_TOKEN` repository secret.

- Preview every post locally, including future ones: `BLOG_DRAFTS=1 npm run dev`
- Build as of another day: `PUBLISH_DATE=2027-01-05 npm run build`

A post can link to one that is still queued: the link shows as plain text until
that post is live. A link to a post that doesn't exist fails the build.

## Front matter

```
---
title: "SEO title, under ~65 characters"
h1: "On-page headline (optional, defaults to title)"
description: "Meta description, ~150 characters"
date: 2027-01-18
category: File too big | Link problems | How-to | Earn from your files | Comparisons
keyword: main search phrase
coverStyle: error | money | stat | steps | audio | video | photo | qr | clock | lock | tracking | deck | code | compare
coverBig: "Short text drawn large on the cover"
coverNote: "One line under the headline on the cover"
---
```

## Quick answers

End every post with `## Quick answers`: each question in bold on its own line
(ending in `?`), then one short paragraph. The build turns these into FAQ
schema and adds them to `llms-full.txt`.

## Images

`node scripts/blog-images.mjs` draws a cover (`public/blog/<slug>/cover.webp`)
for every post that lacks one, plus the shared illustrations in
`public/blog/img/`. It needs Playwright with Chromium, so run it on your
machine (not on Vercel) and commit the images. Inline images use Markdown:
`![alt text](/blog/img/name.webp "Caption")`.

## Writing style

Write like a person who has done the thing: short paragraphs, direct answers
first, real steps, honest trade-offs (say when another tool is the better fit).
No filler intros, no "in today's digital age", no made-up statistics or stories.
Check any number that can change (app limits, prices) and say "as of" when it might.
