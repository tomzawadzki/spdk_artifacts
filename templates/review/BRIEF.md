# Brief: TITLE

Write this before any slide. The build leaves it out; it stays next to the
deck so that reviewers and later updates start from it.

## The ask

- Kind: review deck for a Gerrit series.
- Series: Gerrit NNNNN to NNNNN, on SPDK master `SHA`. The terminal patch
  set, NNNNN/N, is pinned, and the series is its parent commits down to that
  base. Decisions lists each change that is a prerequisite the request did
  not name, and each related change that is out of scope.
- Issue: https://github.com/spdk/spdk/issues/NNNN
- Readers: reviewers of the series, reading alone. What they know, and
  what they lack:
- Length: about 15 slides.
- End points: where the story starts and where it stops. What is out of
  scope:

## Section goals

Each goal says what the reader knows when the section ends.

1. The failure, as seen in a real log:
2. What the test does:
3. The mechanism, in four slides on one figure: normal behaviour, the
   mode that fails, how it fails, how it works with the fix:
4. The evidence, runs without the series first:
5. One slide per patch:

## Facts and where to check them

Every number and name on a slide comes from a row of this table. For a
number, say what it measures (a call's duration, or the gap between two log
lines), on which clock, and how its sample was chosen.

| Fact | What it measures, and the sample | Source: run, attempt, job, tested revision | Link |
|---|---|---|---|
| | | | |

## Decisions

What was decided without the author, with the reason, so that the author can
overturn it: a change the ask left out, the deck's directory, a choice the
author could not be asked about.

-

## Open questions

-
