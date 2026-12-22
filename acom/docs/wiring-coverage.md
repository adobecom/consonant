# Milo's wiring, checked against our blocks (C2-70)

Written 2026-12-22. The source list is the wiring deep dive
(`docs/future-notes/platform-proposal/deepdive/wiring.md`): about 35 places where Milo's own code
reaches into a block by its name, its position or its authored table. None of them raises an error
when it stops matching. This file gives each one a state for our blocks.

How it was checked: a one-off probe loaded each harness test page twice, once with Milo's blocks and
once with ours as drop-ins. It used the same server and pages as `npm run check:wiring`, at 1440
wide, scrolled top to bottom, waited 6 s, and caught every analytics event. It compared every
`daa-lh`, every `daa-ll`, nested tab labels, icon addresses, preloads, JSON-LD, block status and
events. Then the code was read for the hooks a page can't show.

States:
- **tested**: a check in `check:all` holds it today.
- **holds**: the probe or the code shows it matches, but no check guards it yet.
- **gap**: ours differs from Milo's, found by the probe or by reading the code.
- **untested**: not tried yet; could go either way.
- **n/a**: doesn't apply to our blocks, with the reason.

## TL;DR

- **36 hooks: 6 tested, 8 hold but nothing guards them, 7 gaps, 11 untested, 4 n/a.**
- **Dec 22, after fix order 1:** 13 tested, 5 hold unguarded, 1 named (tabs labels, decision), 2 gaps left (federated icons, one class name), 11 untested, 4 n/a.
- **Dec 22, fix order 1 done:** analytics. Router marquee and What's New now match Milo's labels and events; tabs and category router are named and pinned (2 decisions and 1 budget call waiting). check:wiring compares every label and event; 2 planted faults prove it.
- **The biggest find: analytics.** `check:wiring` compared only block-level labels, so C2-65's
  "same analytics labels" was true for blocks only. Inside the blocks, 4 of our blocks write
  different link labels than Milo's. Ours also send none of the 2 events Milo's send: the router
  marquee's "slide seen" and the category router's hover. Reports would split, and two events would
  go missing. The page looks identical.
- **Second: federated icons.** 6 of Milo's blocks rewrite `/federal/` icon paths
  (`getFederatedUrl`); ours never do. Our test pages don't author federal paths, so nothing shows
  it yet.
- **Untested and high-risk: fragments.** The homepage is built almost entirely from fragments. No
  check feeds a block its rows from an inline fragment, a personalized row, or a `mep-lingo` row.
- **What holds:** block loading by name, preloads, the LCP section, Korea's rule, links in 3
  locales, block-level labels, personalized headings, CTAs and links. Keeping Milo's names (C2-6)
  is why these hold.

## The table

| # | Hook (wiring.md) | State | What we found | Fix |
|---|---|---|---|---|
| 1.1 | Block loads by name (`C2_BLOCKS`) | tested | Every swapped block `data-block-status="loaded"`, no `data-failed`; check:wiring compares status since Dec 22 | none |
| 1.2 | `useblockcode` forks in `libs/mep/` | untested | Forks of our blocks' names: tabs 5, rich-content 3, explore-card 3, elastic-carousel 2, news 2, router-marquee 1, base-card 1, carousel-c2 1. A live test that uses one swaps Milo's old code back in over ours | List the forks and the live tests behind them before launch; one test page with a fork |
| 1.3 | Preloads per block name | tested | Same files preloaded with ours; check:wiring compares the preload list since Dec 22 | none |
| 1.4 | LCP preload knows listed names | tested | Same as 1.3 | none |
| 1.5 | LCP section = first with a block | holds | Our blocks stay `div.<name>` in their section | none |
| 1.6 | LCP image rule | holds | Measured live: the hero image is the LCP (router-marquee WORKLOG §36) | none |
| 1.7 | Auto-blocks from links (M@S, fragments) | tested for merch | Our merch card answers both M@S auto-blocks (C2-63, plans-cards overlay). Not tried: an M@S link inside another of our blocks | One fixture with an M@S link in a rich-content |
| 1.8 | Inline fragments spliced in as rows | untested | The homepage is built from fragments; no test page feeds our blocks rows from one | A test page per block with one fragment-fed instance |
| 1.9 | `hide-block`, `injectblock`, header/footer by metadata | n/a | Names kept, so metadata naming them still works; we render into the block's own element | none |
| 2.1 | MEP selectors (name, number, CTAs, headings) | tested | C2-69: 32 of 32 runs | none |
| 2.2 | MEP row and cell replaces | untested | | A manifest that replaces `row2` and `row1 col2` on each block |
| 2.3 | `in-block:` commands (merch, gnav) | untested | Only merch and gnav read them; our merch card doesn't read `mep.inBlock.merch` | Read the code path, then a manifest with an in-block promo |
| 2.4 | `useblockcode` analytics tag | holds | Keys on the class, which we keep | none |
| 2.5 | `mep.martech` suffix on labels a block writes itself | fixed | Router marquee's slide labels carry it, from Milo's config (Dec 22) | none |
| 2.6 | MEP LCP check looks for `.marquee` | n/a | Milo's own router marquee isn't found either; same as Milo | none |
| 2.7 | `mep-lingo` regional swaps | untested | | A test page with a `mep-lingo` row |
| 3.1 | Block label (`b1\|router-marquee`) | tested | check:wiring, en-US, de, kr | none |
| 3.2 | Link and inner labels (`daa-ll`, inner `daa-lh`) | fixed, tested | Dec 22: router marquee writes Milo's `rm-slide` and `rm-nav-<n>--<slide title>`; What's New numbers link then pause as Milo's base-card, with Milo's own pause words (also translated now). check:wiring compares every on-screen label without its position number. Named: router marquee position numbers (d-rm-link-positions, pending), category router order (d-cr-analytics-budget, pending) | Category router waits on its budget call |
| 3.3 | Labels translated back to English (`processTrackingLabels`) | fixed | Router marquee calls it for the labels it writes late (as Milo's); labels set before Milo's martech runs are cleaned and trimmed by martech itself, part by part | none |
| 3.4 | Tabs nest the labels of blocks in panels | named | Milo's own code mislabels the outer panels: every tabs block scans every section, so each inner tab set relabels the outer panel with its own first tab (Photo panel: `t1Ind`). Ours labels the panel by its tab (`t1Pho`). Pinned in check:wiring | d-tabs-nested-label (owner, with analytics; recommend keep ours) |
| 3.5 | Events a block sends | fixed, tested | Dec 22: router marquee sends Milo's `auto-/user-slideseen-<n>--<title>\|<section>\|b<n>`, once per slide, when it is active and its title is fully on screen. check:wiring catches every event after 6 s of autoplay and a pointer over each block. Category router's hover event is written, held for its budget call | d-cr-analytics-budget |
| 3.6 | Branch links carry the block name | holds | Class kept | none |
| 3.7 | Activity Map | n/a | Lives outside Milo; reads the labels in 3.1 and 3.2 | Covered by 3.2 |
| 4.1 | Link pipeline (localize, `#_blank`, `#_dnt`, `\| aria label`) | tested in part | Localized links match in de and kr. Hash flags and `\|` labels not tried | Author one link of each flag on the test pages |
| 4.2 | Placeholders `{{key}}` | untested | Replaced on the authored page before blocks run, so likely holds | One placeholder per block in a test page |
| 4.3 | Federated icon paths | **gap** | Milo's router marquee, category router, rich-content, What's New, News and Products call `getFederatedUrl`; ours don't | Call it where Milo does; a test page with a `/federal/` icon |
| 5.1 | Korea free-trial rule | tested | C2-65; category router left out (no-go, Dec 22) | none |
| 5.2 | Merch CTA sizing reads block names | untested | Keys on `.router-marquee` etc., which we keep | A test page with an M@S CTA in the router marquee |
| 5.3 | Checkout links from authored links | tested | Plans cards (C2-63) | none |
| 5.4 | M@S fragment personalization | untested | Depends on 2.3 | With 2.3 |
| 6.1 | Structured data (JSON-LD) | n/a | None of the blocks we swap writes it; probe: same count | Revisit for FAQ and accordion |
| 6.2 | One `h1`, heading ids for jump links | untested | | Add to the page-level checks (C2-53) |
| 7.1 | Global CSS on class substrings | gap (no visible effect) | `.acom-product-lockup-label-row` matches Milo's `[class*="label-"]` type rule. Overlays pass, so our own type wins today | Rename the class; the block build refuses those substrings |
| 7.2 | Section features keyed on block names | holds in part | The router marquee's `data-rm-poster` is honored. Not tried: bento stack around rich-content, masonry counts | One test page with a bento stack section |
| 8 | Preflight and Nala tests | untested | Preflight wants the LCP in section 1 (holds, 1.5); Nala selects inner classes we don't keep | List the Nala selectors for our blocks |
| 9 | Accessibility helpers | untested | `\| label` link text becomes `aria-label` before blocks run | With 4.1 |

The probe's plans-cards comparison doesn't count: Milo's own merch blocks fail on that test page
without commerce (9 `data-failed`), so only ours was read there.

## Order to fix

1. **Analytics (3.2, 3.3, 3.5, 2.5):** match Milo's label strings and events in the router
   marquee, category router, What's New and tabs. Extend check:wiring to compare every `daa-ll`,
   inner `daa-lh`, events, block status and preloads. About a day.
2. **Tabs nested labels (3.4):** match Milo's. About an hour, plus a question to analytics.
3. **Federated icons (4.3):** about an hour, plus a test page.
4. **Fragments, row replaces, mep-lingo, placeholders, hash flags (1.8, 2.2, 2.7, 4.1, 4.2):**
   new test pages for check:wiring. About a day.
5. **MEP forks and in-block commands (1.2, 2.3, 5.4):** a list and an owner per live test. Half a
   day, plus who runs Target.
