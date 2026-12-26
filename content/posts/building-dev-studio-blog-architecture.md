---
title: "Building a Zero-Cost Git-Backed Blog with Automated Dev.to & Medium Routing"
subtitle: "How hridayesh.debstudio.in publishes technical and entertainment posts without a database or paid CMS."
date: "2026-12-26"
category: "technical"
tags: ["architecture", "vercel", "githubactions", "webdev"]
coverImage: ""
published: true
---

## Why Git-Backed + Serverless?

Running a personal dev studio blog shouldn't require paying for a database, a headless CMS, or an always-on workflow server. By combining **Vercel Serverless Functions**, **build-time static HTML generation**, and **GitHub Actions**, every post lives as a clean Markdown file right inside the portfolio repository.

### How Category Routing Works

- **Technical posts** (`category: technical`) are automatically published to **Dev.to** via its free REST API with `canonical_url` pointing back to `hridayesh.debstudio.in`, plus an email summary with a 1-click Hashnode import link.
- **Entertainment posts** (`category: entertainment`) trigger an email notification with the live canonical URL, tags, and a direct `medium.com/p/import` link so Medium imports the full article, images, and canonical metadata in seconds.

### Built-in RSS Feeds

Every build automatically generates split RSS feeds:

- `/rss/tech.xml` — Technical, AI/ML, and engineering posts
- `/rss/entertainment.xml` — Entertainment, gaming, and media posts
