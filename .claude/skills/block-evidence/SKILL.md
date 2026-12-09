---
name: block-evidence
description: Stage 1 of rebuild-block. Measure what the reference implementation does on the live site (layout at each width, hover, scroll motion, media loading, authoring shape) and read what the design draws from the design tool, then write the breakdown into the block's work log. Use before writing any code for a block, or when the design or the live block changes. Arg: [profile] <slug>.
---

# block-evidence: read both truths before building

Read the profile (`rebuild-block/profiles/<team>.md`) and `rebuild-block/rules.md` first. This
stage writes evidence and a breakdown; it changes no block code.

## Steps

1. **The live content and authoring.** Save the live fragment the block is authored from (the
   content as authors write it: rows, cells, section metadata). Note every authoring shape the
   reference accepts (e.g. a picture whose alt carries a video URL, a link the loader already
   turned into a video). Section metadata matters: backgrounds and spacing come from it.
2. **The reference, measured live** (profile: *Reference*, *Scripts → evidence*). At each width:
   every piece's box, type, color and radius; resting, and with the card the design draws as
   active hovered. One CSS pixel per design pixel in the screenshots. Headed browser if the site
   refuses headless; block measurement beacons.
3. **The reference's motion, recorded.** Scroll it through in steps at phone and desktop, with and
   without reduced motion; record positions, sizes, opacity per step, and what the scroll costs.
   Keep the pointer off the block unless hover is what's being recorded (a parked pointer widens a
   card and moves the others).
4. **The design, read** (profile: *Design*). Every layer's size, place, layout, color, radius,
   text style and bound variables, per width, plus the container the block sits in. From the API,
   never typed. Type roles: map the design's text styles to the base library's type tokens.
5. **Media.** Fetch the real pictures and videos for overlays and stories into gitignored folders;
   note how the reference loads them (lazy, poster, preload) — that becomes a must-keep.
6. **The breakdown** (work log entries 1–2):
   - what the reference does, piece by piece, and what it costs;
   - what the design draws, and where it differs from the reference (each difference: design wins
     for looks, the reference wins for behavior, or it's a question with its decider);
   - which pieces the base library has, which are shared parts that already exist, which are new;
   - open questions, each with whose call it is.
7. **Report** with a TL;DR and the list of design questions. Stop for the owner before building.

## Pitfalls seen
- Live personalization (promos, logged-in variants) changes the page: pin or exclude it.
- A design frame can be a single still of a moving thing (the phone card deck): ask which moment
  it is before building to it.
- Headless captures of the live site get refused or served differently; use the headed browser.
- "Rest" is after scroll-driven motion settles: a staggered row measured with the page parked at
  the block's top is mid-stagger. Take rest positions from the reduced-motion recording, or
  scroll past and back.
- Corners and masks may be a `clip-path`, not `border-radius`; read the reference's CSS source
  when a measured value contradicts the screenshot.
- Downloading the live site's media may need the owner to run the fetch: some agent permission
  modes block it. Don't work around it; list the command.
- Media can be authored on another host (an authoring preview that needs a sign-in). Fetch the
  same path from the live site, from inside one of its pages; never open a video as a page.
