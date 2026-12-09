# SPDK artifacts

Slide decks about SPDK: review decks for Gerrit series and issues in
`gerrit/`, talks in `talks/`, one deck per directory, and the Slidev theme
they share in `theme/`.

```text
theme/            the SPDK theme: headmatter defaults, styles, components
  styles/spdk.css   colours, fonts, titles, click steps, transition
  components/       drawings that know nothing about SPDK
  components/spdk/  CommitHead, which links to the SPDK Gerrit
  slide-top.vue     the section track and variant names of a talk
templates/        starting points: review/ and talk/
scripts/          new-deck, check-deck, build-onefile, build-site
gerrit/<name>/    a review deck
talks/<name>/     a talk
talks/devmeetup_26/<name>/
                  a talk of the 2026 SPDK developer meetup
talks/devmeetup_26/common/
                  what the meetup talks share: style.css, which each
                  talk's style.css imports
```

This repository holds the decks and the code that builds them.

## Setting up

Install once at the top of the repository with Node.js 24
(`.node-version`), and Playwright's Chromium, which `npm run check` and
the PDFs of the site build use:

```sh
npm ci
npx playwright install chromium
```

Any clone works, a scratch one too: the scripts take paths from the top
of the repository they are in. On a Linux distribution Playwright does not
list (Fedora, say), the install warns that it downloads a fallback build
for Ubuntu; that build works.

## Adding a deck

```sh
npm run new -- gerrit/issue_1234 --title "Retry storm in lib/foo"
npm run new -- talks/my-talk --title "My talk"
npm run new -- talks/devmeetup_26/my-talk --title "My talk"
```

This copies `templates/review/` for a deck in `gerrit/`, or
`templates/talk/` for one in `talks/` or in an event directory under it, to
the new directory, and points `theme:` at the theme from there; the site
build publishes only those two groups. Fill in its `BRIEF.md` first. The build leaves the brief out.
Then preview the deck while you write it:

```sh
npx slidev gerrit/issue_1234/slides.md
```

A deck is `slides.md`, which starts with `theme: ../../theme` (one
`../` more in an event directory) and a title. The theme sets the rest of the headmatter: the light colour
scheme, the fonts, no favicon, hash routing and `transition: hold`. A
deck can add:

- `components/`: components that only this deck uses. Move one to
  `theme/components/` when a second deck needs it, and keep SPDK out of
  it (`npm run check:theme`), or put it in `theme/components/spdk/`.
  A deck's components import the theme's helpers as
  `@theme/composables/...` and its types as `@theme/components/types`.
- `data/talk.ts`: the parts of a talk and its variants. A slide with
  `part: n` in its frontmatter gets the section track. A slide with
  `variant: <id>` gets the variant tabs at the top right, where a click
  jumps to a sibling at the same click. Shift+1 to Shift+n turn a
  variant off and on, and every way of moving skips the slides of a
  variant that is off. `proposed` adds a line to each slide of a variant.
  See `theme/deck.ts` and `templates/talk/`.
- `style.css`: styles that only this deck uses.

A talk in `talks/devmeetup_26/` starts its `style.css` with
`@import "../common/style.css";`, the styles every meetup talk shares,
and its cover is `<Cover />`, which shows the headmatter's `title` and
`author`, or `<Cover title="..." sub="..." />`. Data a figure draws goes
in the slide's frontmatter, and data that several slides share in the
headmatter, which a component reads from `configs`. `npm run new` writes
that import for a talk in an event directory that has a
`common/style.css`.

To remove a deck, delete its directory. Nothing else refers to it.

## Classes and components of the theme

| Class or component | What it is |
|---|---|
| `<p class="kicker">` after a title | the claim of the slide, in one line |
| `<p class="src">` | the source line at the bottom of the slide |
| `.cols` | text on the left, code on the right |
| `.ok` | a result with the change applied |
| `.log` | lines from a log, at 14 px |
| `.cover`, `.big`, `.lede` | the title slide |
| `class: middle` | the body centred under the title; `defaults: { class: middle }` for every slide |
| `v-click="n"`, `.ghost`, `.restyle` | click steps that keep their space |
| `.seq`, `.dw` | the fixed place of a sequence diagram or a drawing; it takes no space in the flow (below) |
| `.tr-vfio-user`, `.tr-tcp`, `.tr-rdma` | the accent colour of a transport, in a talk; a review deck keeps green for "with the fix" and takes `var(--tr-rdma)` and the like for a mark a legend names |
| `<CommitHead>` | a Gerrit change at the top of a patch slide |
| `<SeqDiagram>`, `<LayerStack>`, `<StateGrid>`, `<CompareTable>`, `<Drawing>` | drawings; each describes its props in a comment at its top |
| `<BarRows>`, `<StackBar>`, `<Donut>`, `<ShareColumns>`, `<SplitBar>`, `<StepsShot>` | charts that take their data as props, usually `v-bind="$frontmatter.figure"` |
| `<Cover>` | the cover: the headmatter's `title` (or `title`), an optional `sub` and the headmatter's `author` |
| `<BoxFlow>`, `<BoxRow>`, `<CompareCols>`, `<Cards>`, `<FlowArrow>`, `<Hatch>` | boxes in a row, side by side, in columns or as cards; an arrow; a hatch pattern |
| `.fig` and the `fig-` classes (`styles/figures.css`) | the type, marks (`fig-solid`, `fig-hatch`, `fig-tint`, `fig-open`, `fig-dashed`) and boxes of those figures, screenshots (`fig-img`, `fig-shot`, `fig-pics`, `fig-cap`) and `fig-todo`, a figure still to draw |

`.seq` and `.dw` are absolutely placed, under the title, so a figure stays
put from slide to slide. Text after one is laid out as if it were not
there: give that text a top margin of the figure's height plus about
20 px, as in `<div style="margin-top: 260px">` under a 240 px drawing, and
look at the result. The check reports text over the source line, not
text over a figure.

`<CommitHead>` takes the change number, the patch set the slide is about
(`ps`, optional: the number then links that patch set), its place in the
series, its subject, its diffstat and `fix` for the patch that fixes the
issue. The values below are made up:

```html
<CommitHead change="12345" ps="3" :pos="2" :total="3" subject="lib/foo: bound the retries of one request" stat="lib/foo/foo.c, 9 lines added, 3 removed" fix />
```

## Checking a deck

```sh
npm run check -- gerrit/issue_1234
```

This builds the deck as the site does, renders every slide and every
click in Chromium, and writes to `_check/gerrit/issue_1234/`: `final/`
(each slide at its last click, as an export without clicks), `clicks/`,
`grey/` (greyscale, without CSS backgrounds), `sheet.png` (a contact
sheet) and `report.txt` (empty when nothing was found), with `console.txt` (every console message in
full), `build.log` and `dist/` (the build). A slide without clicks has one
frame in `clicks/`, the same as its final frame. It checks the final
frames and every click frame. It fails on a build error, console errors
and warnings, anything off the slide or clipped, anything over the source
line or the section track, an element with `position: fixed` (in a slide,
that is a class named like a UnoCSS utility, such as `fixed`), and an
element marked `data-stable="<name>"` that is not in the same place on
every slide that has it.

`final/` is the screen view, the mark on the newest step included. `grey/`
is a black and white print: print media, so what a style keeps to the
screen is gone, in greyscale, without CSS backgrounds (SVG fills stay).
Text that fades there, white on a coloured box, say, is reported as
`faint in print`. Keep a failure readable without its colour: dark text
and a thick border or a shape of its own, and legend keys drawn as marks
(filled against open), not as coloured backgrounds.

Which look a PDF gets depends on how it is made. `slidev export` renders
with screen media: its PDF has the screen look, the newest-step mark
included. The print look is what Chromium applies when it prints with
print media, as the check does for `grey/`: Slidev's export server, its
print view (`/?print=true#print`), `page.emulateMedia({ media: 'print' })`
and `page.pdf()` in Playwright (see `scripts/check-deck.mjs`). The site
makes its PDFs with `slidev export`, so each page looks like the slide in
a browser at its last click. Two things that a deck turns off in a print
or an export are missing from the PDF. One is the mark on the newest step
of a component that draws its own steps (`theme/composables/useStep.ts`).
The other is the clock of the meetup schedule.

`--no-clicks` skips the click frames. `--out DIR`
writes elsewhere. The directory then belongs to the check, which replaces
its own outputs there, and refuses a directory that holds other files.

Text under 14 px on the 980 px slide, and text faint in print, are
warnings, and `--strict` fails on them too. A talk, a deck with
`data/talk.ts`, is read from the back of a room, so the text in its
figures has a minimum of 18 px. A figure is an SVG drawing or an element
marked `data-figure`. `templates/talk/style.css` sets the theme's
drawings to 18 px. As warnings, `report.txt` gives these as one line for
each slide, with the count, the smallest size and the first text. The source line (`.src`,
0.6rem, about 10 px) and the slide furniture (the section track, the
variant tabs, the page number) are exempt from the 14 px minimum, not from
the print check: a print loses a white tab name as much as a white label.
Keep the source line for citations, and put a caveat that a claim
depends on in body text. A new deck must
pass `npm run check -- <deck> --strict`.

## One file

```sh
npm run build:onefile -- talks/my-talk
```

writes `_onefile/talks/my-talk/slides.html`, the deck in one file with
its scripts, styles and fonts, which opens from `file://` with no
network. Use it for a talk shown offline or a deck attached elsewhere.
The same sources give the same bytes in any checkout.

Images and other files in the deck's `public/` go into the file as data
URLs wherever a slide, a template, a style attribute or a stylesheet
refers to them, as in `<img src="/a.png">` or `url(/a.svg#view)`. A path
written as a string in a component's script is not seen: import the file
there instead. The build fails on a reference to a local image, video or
sound that it cannot put in.

## Testing the scripts

```sh
npm test
```

runs the cases in `tests/`: decks that `npm run check` must report or
pass, decks that `npm run build:onefile` must build and load offline or
refuse, repositories in which `npm run check:site` must find a deck the
build left out, navigation that stops early or goes on past the last
frame, and the titles and groups
`npm run new` must take or refuse. Each
`case.json` says what is expected. Run it after a change to `scripts/` or
`theme/`, and add a case for each problem found.

## Publishing

The repository is on GitHub, <https://github.com/tomzawadzki/spdk_artifacts>.
On each push to `main`, `.github/workflows/pages.yml` runs
`scripts/build-site.mjs` and deploys `_site/` to
<https://tomzawadzki.github.io/spdk_artifacts/>. A deck at
`gerrit/issue_1234/slides.md` is published at `gerrit/issue_1234/`, and a
talk at `talks/my-talk/`. The PDF of a deck is next to its directory, at
`gerrit/issue_1234.pdf` or `talks/my-talk.pdf`, with one page for each
slide at its last click. The front page, `index.html`, is the tree of
every deck, by directory, with a `[pdf]` link after each deck. Each directory above a
deck (`gerrit/`, `talks/`, `talks/devmeetup_26/`) gets an index of its own
with its part of the tree, and a directory's name in any tree links to it.
The script reports decks that fail to build and
publishes the others. It publishes a deck whose export fails without a
PDF or a `[pdf]` link. If every deck fails, the workflow does not deploy.
Pages must deploy from GitHub Actions, set in Settings > Pages > Source.

To build the site locally, run `node scripts/build-site.mjs`. It builds
one deck for each CPU at a time, then exports the PDFs one by one. To
make the PDF of one deck, run
`npx slidev export talks/my-talk/slides.md --output /tmp/my-talk.pdf`.

Before publishing, commit the candidate and run

```sh
npm run check:site -- gerrit/issue_1234
```

It builds the committed `HEAD` from a clean clone, as Pages does, and
fails when a deck of the commit is missing from the build (the site build
leaves out a deck that fails, and succeeds with the others), or when a
deck has no PDF. It serves the
site under `/spdk_artifacts/` and steps through the deck in Chromium with
the right arrow key, and fails when a press does not reach the next slide
or click of the deck's print view, the frames `npm run check` renders, or
when one more press after the last of them still moves the deck. It
also reports failed requests, HTTP errors, requests to other hosts, console
errors and warnings, and fonts that did not load. Then it
stops its server and removes the clone. Without a deck name it checks
every published deck.

Its output is its only record: it removes its clone unless given `--keep`.
To hand the result on, save the output and the exit status:

```sh
npm run check:site -- gerrit/issue_1234 > check-site.txt 2>&1; echo "exit $?" >> check-site.txt
```

Each deck is one commit, `gerrit/issue_1234: add the slide deck for ...`,
signed off by its author:

```sh
git commit -s
```

While that commit is in review, update the deck by amending it. Once it
has merged, add a commit that names the new patch set. The author pushes
`main` to GitHub. Nothing posts the link, so add the deck's URL to the
Gerrit change or the issue by hand, as a comment.
