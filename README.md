# SPDK artifacts

Slide decks about SPDK issues and Gerrit changes, one deck per directory.

## Adding a deck

Create `gerrit/my-deck/slides.md`. Each deck is two directories down, and
directories that start with `.` or `_` are skipped. Install once at the top
of the repository with Node.js 24, then start the deck's dev server:

```sh
npm ci
npx slidev gerrit/my-deck/slides.md
```

To use the SPDK theme, start `slides.md` with:

```md
---
theme: ../../theme
title: Deck title
---
```

`<CommitHead>` from the theme heads a slide about one Gerrit change, for
example `<CommitHead change="29808" :pos="4" :total="5" subject="..."
stat="..." fix />`. Put components that only one deck uses in that deck's
`components/` directory.

To remove a deck, delete its directory.

## GitHub Pages

On each push to `main`, `.github/workflows/pages.yml` runs
`scripts/build-site.mjs` and deploys `_site/` to
<https://tomzawadzki.github.io/spdk_artifacts/>. A deck at
`gerrit/my-deck/slides.md` is published at `gerrit/my-deck/`. The script
reports decks that fail to build and publishes the others. If every deck
fails, the workflow does not deploy.

To build the site locally, run `node scripts/build-site.mjs` after
`npm ci`. Pages must deploy from GitHub Actions, set in Settings > Pages >
Source.
