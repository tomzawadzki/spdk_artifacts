# Brief: TITLE

Write this before any slide. The build leaves it out; it stays next to the
deck so that reviewers and later updates start from it.

## The ask

- Kind: talk. Outline: an explanation on one case, a decision session or a
  briefing.
  - An explanation replaces the sample slide of `slides.md` with its case.
  - A decision session opens with the case or the current state, then names
    the main decision on the slide after it.
  - A briefing has no case and no Asks below. It replaces the sample slide
    and "After this talk" with the first information the audience needs. If
    it drops the cover, it sets `layout: default` in the headmatter.
  - Every outline sets `parts` in data/talk.ts and each slide's `part:` to
    its own sections, and removes the ask from the last slide when none is
    open.
- Audience: what they know well, and the terms and pieces of SPDK they
  lack. Every term they lack is defined once, before its first use.
- Purpose: what the audience can do after the talk.
- The sentence the audience keeps:
- Length: N minutes of presenting, then N minutes of discussion if there is
  one. About N live slides and the backup slides. Notes cover the
  presenting only, at about 100 spoken words a minute.
- The case, and its source with a link:
- What happens next, for a briefing:
- End points: where the story starts and where it stops. What is out of
  scope:

## Section goals

One line per section of `parts` in data/talk.ts: the question the section
answers, then its goal. A goal says what the audience knows when the
section ends, and each section ends in the state the next one starts from.
A slide that serves no goal goes to the backup slides or is deleted.

1. One:
2. Two:
3. Three:

## Asks

What the room is asked to answer. Delete this section when the talk asks
nothing.

| Ask | Answer sought | Who can give it | What happens next | Slide |
|---|---|---|---|---|
| | | | | |

For each ask that is a choice: the options, the trade-off that decides, and
the recommendation or the evidence still missing.

-

## Kicker sequence

The kicker of each live slide with content, in order, written before any
slide and updated when the live order changes. Read alone, the list makes
the talk's argument. For slides that exist once per variant, list the live
route once and mark each variant shown or on demand.

1.

## Facts and where to check them

Every name, number and call on a slide comes from a row of this table.

| Fact | Source file or document | Function, line or section |
|---|---|---|
| | | |

## Decisions

What was decided without the author, with the reason, so that the author can
overturn it.

-

## Open questions

-
