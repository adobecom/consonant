# Where we are: the hidden wiring, and what's left

Script for video 6 of 6 (6:02, December 22, 2026). Rendered with the same kit as videos 1 to 5
(slides and a generated voice, not a screen recording); the narration below is what it says, near
word for word. Each scene names what to show if you record it live instead. [All transcripts](README.md).

**Before recording** (about 10 minutes):
1. In `acom/`: `npm run build`, then `npm run serve:milo` (test pages at `http://localhost:6020`).
2. Open in tabs, in this order:
   - `acom/docs/wiring-coverage.md`
   - `docs/future-notes/acom-proof-plan.md`
   - `BACKLOG.md`
   - `acom/contracts/acom/tabs/tabs.decisions.md`
3. Have a terminal ready in `acom/` for scene 7. The check takes about 5 minutes; record its last
   lines from an earlier run if you'd rather not wait.

Numbers are as of December 22.

## 1. Where this picks up

**On screen:** the board's "Start here" section, videos 1 to 5.

Five videos so far. The walkthrough, progress on the homepage, how contracts work, testing inside
Milo, and building a block. This one picks up on December twenty-second. Nine blocks are built on
Spectrum 2. This video is about what the last two weeks taught us: the parts of a block you can't
see.

## 2. The short version

**On screen:** `acom/docs/wiring-coverage.md`, the TL;DR at the top.

The short version, in four lines. The blocks look right, and they cost no measurable speed. But
Milo's own code reaches into every block in thirty-six places, and none of them shows an error when
it breaks. We checked all thirty-six. Two real breaks are fixed, a few are waiting on a decision, and
eleven haven't been tried yet.

## 3. What's built

**On screen:** Storybook, `adobe.com/Pages/Homepage`, scrolled top to bottom.

What's built. The six homepage blocks: the router marquee, the category router, What's New, the
testimonials carousel, News and Products. Plus three that reach other pages: section headings, tabs,
and the plans pages' merch card. All nine run inside Milo as drop-ins. Authors keep Milo's tables and
Milo's block names. Only the code inside changes. Against the design, every piece is within one pixel
at every width, or the difference has a name and a reason.

## 4. What "wiring" means

**On screen:** `http://localhost:6020/milo.html`, the router marquee running on Milo's loader.

Here's what we mean by wiring. Before a block's own code runs, Milo has already done work on the
page. It localizes links. It applies personalization from Target tests. It removes free-trial buttons
on Korean pages. And after the block runs, Milo's analytics labels every link and section. All of it
finds the block by its name, its position, or the shape of its table. If any of that stops matching,
nothing errors. The page looks the same. The data quietly goes wrong.

## 5. The table: thirty-six places

**On screen:** `acom/docs/wiring-coverage.md`, scroll slowly through "The table".

So we listed every place. Thirty-six, from block loading and preloads, through personalization and
analytics, to links, commerce, search and global styles. Each row has a state. Tested: a check holds
it. Holds: it matches Milo, but nothing guards it yet. Gap: ours is different. Untested: not tried
yet. And not applicable, with the reason. Keeping Milo's block names is why so many rows hold.

## 6. What we found, and fixed

**On screen:** the table's rows 5.1 (Korea), 3.2 and 3.5 (analytics).

Two real breaks. First, Korea. On Korean pages, Milo removes free-trial buttons. Six of our blocks
needed the same rule, and none had it. Now they run Milo's own rule before they read their buttons. Second, analytics. Our
earlier check compared the label on each block, and those matched. But inside the blocks, the labels
on each link were different. And two events Milo sends, a slide being seen and a first hover, never
went out. Reports would have split, and nobody would have noticed on the page. The router marquee
and What's New now write Milo's labels and send Milo's events.

## 7. The check that holds it

**On screen:** terminal in `acom/`, `npm run check:wiring`, the last lines.

One check now holds all of this. It loads each test page twice: once with Milo's blocks, once with
ours. In English, German and Korean, and once more with a personalization file. In English it also
lets the slides play, moves the pointer over every block, and catches every analytics event. Then it
compares labels, links, buttons left on Korean pages, personalized text, events, load status and
preloads. Any difference fails, unless a person has named it.

## 8. And it can fail

**On screen:** `acom/scripts/prove-checks.mjs`, the cases named `wiring-kr`, `wiring-mep`,
`wiring-labels`, `wiring-events`.

A check that has only ever passed might be checking nothing. So each one gets a planted fault. Turn
off the Korea rule. Let a block set its own link address. Put our own prefix on a label. Stop the
slide-seen event. Each time, the check has to fail, and it did. Then the planted file goes back.

## 9. Three calls for the owner

**On screen:** `acom/contracts/acom/tabs/tabs.decisions.md`, then the category router's and router
marquee's decisions.

Three differences are waiting on a person, and the check holds each one exactly as it is. One: the
category router needs forty more bytes to match Milo's analytics, and it's at its budget. The
recommendation is yes. Two: on the plans pages, Milo's own tabs code mislabels the outer panels. The
Photo panel reports as "Individuals". We recommend keeping ours, which says which panel it was, and
telling analytics. Three: on wider screens, Milo numbers the hero's links across hidden copies of the
slides, so its numbers start at thirty-five. The words match. We recommend keeping ours.

## 10. What isn't proven yet

**On screen:** `docs/future-notes/acom-proof-plan.md`, "Phase 1", then the table's untested rows.

Now what isn't proven. The plan's first phase, does the homepage hold up, was due December
eighteenth, and four items are still open. Light and dark mode are not wired. Our dark blocks only
look right because they use fixed colors. A full-page scroll on the live site isn't measured. Speed
isn't yet reported in Core Web Vitals terms. And Firefox and a real iPhone aren't checked. On the
wiring side, eleven places are untested. The biggest is fragments: the homepage is built almost
entirely from them, and no test feeds our blocks that way yet.

## 11. Decisions overall

**On screen:** `BACKLOG.md`, the Now section.

Across all the contracts, sixty-seven decisions are written down, and forty-four are waiting. Most
are design calls, for Will and the design team. Each one has a question, a recommendation and the
person who decides.

## 12. What's next

**On screen:** `acom/docs/wiring-coverage.md`, "Order to fix".

What's next, in order. The owner's three calls. Then the hero's icons, which Milo rewrites for shared
assets and ours don't. Then test pages for fragments, personalized rows and placeholders. Then back to
the first phase: light and dark mode, live scroll, Core Web Vitals, and the other browsers.
Localization comes later. The point of all this is March fifth: not only that the blocks look right,
but that everything Milo does around them still works.
