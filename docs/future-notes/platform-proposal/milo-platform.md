# Persona: the Milo platform engineer

Researched 2026-12-18. Sources: the Milo submodule at `context/milo` (last commit 8128ea41b, Dec 8 2026), public PRs on `adobecom/milo` via `gh`, aem.live docs, and acom's own files. Jira (MWPW) search failed with "Unknown Jira API error", most likely no VPN. Not retried.

Tags: **[E]** means evidenced (a source is cited). **[I]** means inferred from the evidence.

Engineers are named by role only. Usernames in CODEOWNERS and PR threads were read but are not repeated here.

---

## 1. Who they are and what they're measured on

**Who.**
- A member of the `@adobecom/milo-core` team. It owns `libs/utils/`, most core blocks, and the C2 blocks listed in CODEOWNERS (`aside-c2`, `figure-c2`). Other C2 blocks have no CODEOWNERS entry. **[E]** `context/milo/CODEOWNERS:134,143-145`
- Since the redesign foundation landed (Mar 30 2026), 32 distinct authors made 250 commits under `libs/c2`. C2 is a crowded, fast-moving area. **[E]** `git log --since=2026-03-30 -- libs/c2`
- Other teams own their own areas: commerce and merch belong to a commerce team, the gnav and footer to a federal-nav team, personalization to a MEP squad. **[E]** CODEOWNERS:64,88-95,148

**What they're measured on.**

1. **Core Web Vitals on adobe.com, field p75 from RUM.** PRs justify themselves with field data, not lab scores alone.
   - #7185 (Homepage LCP): "Homepage RUM data (Nov 1–16) showed 11.4% of LCPs … at 5s or later". It gives an estimated field p75 drop from 3.46 s to 2.48 s. **[E]**
   - The adobe.com standard is LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (from the user's memory note on Adobe's perf standard). **[E]**
2. **Not breaking production.** "Milo is a hot repo, meaning all changes on main are immediately available in production." **[E]** `CONTRIBUTING.md`, "Release Management"
   - Reverts are common and fast. Examples: #6821 reverted the homepage perf batch #6802 after real-device issues. #6267 reverted the lingo perf batch. **[E]** git log
3. **Throughput through a gated queue.**
   - Every PR needs 2 approvals. **[E]** `.github/workflows/merge-to-stage.js:13`
   - At most 9 PRs merge per batch, plus 3 around a release-control period (RCP). **[E]** merge-to-stage.js:14-15
   - Stage freezes and RCP windows apply. **[E]** merge-to-stage.js:4-6
   - A "high-impact" label pings Slack so others test the change first. **[E]** `.github/workflows/high-impact-alert.js`
4. **Required checks.**
   - Patch coverage of 90% (CONTRIBUTING says 100%). **[E]** `codecov.yaml`
   - eslint on changed files. **[E]** `run-lint.yaml`
   - A browser-compatibility lint against `.browserslistrc` (Safari ≥ 17.2). **[E]** `code-compatibility.yaml`
   - Nala end-to-end tests on Chromium, Firefox and WebKit, plus MAS and MEP suites. **[E]** check runs on PR #7185
   - QA "Verified" sign-off in Jira on each PR. **[E]** #6867, #7004, #7185 reviews

## 2. Non-negotiables and red lines

1. **Nothing extra before LCP.**
   - Milo preloads the first section's blocks and their declared deps (`STATIC_BLOCK_DEPS`). **[E]** `libs/utils/utils.js:2440-2460, 2517-2560`
   - It loads martech, georouting and similar only after LCP. **[E]** `utils.js:2730` `loadPostLCP`
   - The EDS rules: under 100 KB aggregate payload before LCP. "Loading from or connecting to a second origin before the LCP occurred is strongly discouraged." Fonts load after LCP. Preload and `fetchpriority` don't help and can hurt. **[E]** https://www.aem.live/developer/keeping-it-100
   - Real example: #7004 removed two late imports from router-marquee's render path for −528 ms LCP. A unit test now *asserts* the block has no static import of those files. **[E]**
   - So "one more file in the head" is a red line unless it is proven free. **[I]**
2. **Proof in their format.** Reviewers ask for numbers:
   - "a quick Slow 4G/processor slowdown test of how many ms the added code to utils.js cost us" (#6961 review). **[E]**
   - Perf PRs carry before/after tables at Fast 4G, Slow 4G and 4× CPU, the median of 5 cold runs, plus field p75 (#7004, #7185, #6947). **[E]**
   - Reviewers measure CLS themselves: "The layout-shift observer attributed 0.1227" (#7139 inline review). **[E]**
3. **Use the tokens that already exist; don't invent new ones.**
   - "We usually have close-enough tokens that we should be using, so we stick to the system that we've built." **[E]** (#7295 inline)
   - "Could we go for a close enough token…" (#7137). "Could we use existing color tokens … instead of hardcoded colors?" (#7091). **[E]**
   - "Let's not tie sizes to spacing tokens." For sizes, reviewers prefer local custom properties like `--rm-arrow-size: 48px`. **[E]** (#7295, #7139)
4. **Don't touch global CSS lightly.**
   - "That avoids touching `libs/c2/styles/styles.css` for an a11y fix" (#7137). A reviewer pushed a shared-token change to a follow-up story rather than edit the global sheet. **[E]**
   - `libs/c2/styles/styles.css` is 68 KB raw. `libs/styles/styles.css` is 32 KB. **[E]** `wc -c`
5. **Block isolation over sharing.**
   - The team chose to duplicate MAS helpers across two marquees so "changes to one block [don't] break the other" (#7091). **[E]**
   - This is the opposite of a shared atom layer, so expect skepticism there. **[I]**
6. **No mixing C1 and C2 blocks.**
   - The loader refuses C1 blocks on C2 pages (`isInvalid`). **[E]** `utils.js:1478, 1521`
   - In #6961 a reviewer asked whether loading C2 blocks via `externalLibs` on non-C2 pages "should … be possible". The answer: "We still require foundation: c2 and should not mix C1/C2 blocks." **[E]**
7. **Dependencies are a cost to remove, not to add.**
   - #6947 cut Spectrum requests on the DC plans page from 31 to 0. **[E]**
   - #7035 stopped the unconditional preload of the `lit` library (`lit-all`). **[E]**
   - The EDS Block Collection says blocks have "No dependencies" and should have no negative performance impact. **[E]** https://www.aem.live/developer/block-collection
   - A Spectrum Web Components (SWC) runtime or Lit in an acom block would be rejected on sight. **[I]**
8. **Tokens come in as a pinned, trimmed, reviewed PR.**
   - Milo already consumes S2A tokens through a nightly bot PR. It pins a tarball by SHA-256 and drops excluded tokens: button colors "waiting for some clarity", font families "already defined in Milo", grid breakpoints "can't use tokens in media queries". **[E]** `.github/workflows/update-s2a-styles.js:22-53`
   - This is the precedent for how outside tokens enter Milo. **[I]**

## 3. Pain points today

- **LCP on the homepage hero.** Router-marquee has had many perf passes: #6802 → reverted #6821 → re-landed #6867, then #6967, #7004 and #7185. The last fix works by making the marquee 0.1 px shorter. A reviewer called it "a bit dirty" and said "This might fail at any point and we won't have a good mechanism to track its failure." **[E]**
- **No automated perf alarm yet.** A ticket is open "for monitoring performance & alerting on acom" (#7185 comment). OpTel integration gaps are open (#7377). **[E]**
  - The `helix-psi-check` that CONTRIBUTING lists did not appear in #7185's check runs. **[E]** That suggests PSI is not a hard gate here today. **[I]**
- **Real-device regressions that lab tests miss.** Examples: the #6821 revert and the iOS 26 Safari `atan2/tan` parallax bug in #6867. **[E]**
- **Design asks that break the system.** "the design wants a medium-wide (900-1280) and medium-narrow (768-899) … breaks Consonant" (#7091). **[E]**
  - Missing tokens: "there are no existing token for this one unfortunately… let's hope that design updates it" (#7091). **[E]**
- **Duplicated code and drift across C2 blocks:**
  - MAS helpers copied between blocks (#7091).
  - Caret masks duplicated in faq and tabs (#7137).
  - Mixed primitive, semantic and literal values in one file: "this uses a primitive, L129 uses a semantic token, L216 simply uses `1px`" (#7091). **[E]**
- **Listener and observer hygiene.** Resize and scroll listeners are never removed. MutationObservers watch the whole header (#7195, #7091). **[E]**
- **CSS lint doesn't cover C2.** `lint:css` only checks `libs/blocks/**` and `libs/styles/*.css`, not `libs/c2/**`. **[E]** `package.json:17`
- **Review load.** Two approvals, a 9-PR batch cap, and a weekly review SLA ("within one week", CONTRIBUTING). **[E]** Any proposal adds to a queue that is already full. **[I]**

## 4. How they'd react to acom: likely objections, ranked

**1. "It's a second token system on the page."**
- acom adds `--acom-*` over S2's `--swc-*` tokens (README). Milo C2 runs on `--s2a-*` in `libs/c2/styles/styles.css`, and reviewers insist on "the system that we've built". **[E]**
- acom's STATUS notes the Adobe assistant already ships its own S2 tokens (about 50 KB, 0% used at load). **[E]** `acom/STATUS.md:325`
- A third set is the objection they'd raise first. **[I]**
- *What answers it:*
  - Show the head CSS diff on a real page: which `--s2a-*` rules go away for each `--acom-*` rule added.
  - Or map `--acom-*` onto `--s2a-*` names where values match, so nothing duplicates.
  - Offer a migration path where the token file arrives like `update-s2a-styles.js`: a pinned, trimmed, bot-opened PR with an exclusion list.

**2. "A shared sheet in the head is CSS before LCP that we didn't sign off."**
- `acom/milo/styles/acom-shared.css` is 31.8 KB raw. It rides in the hero's CSS or loads once per block. **[E]** `acom/STATUS.md` ~line 240
- STATUS shows first paint moved: "likeliest the shared sheet in the head", page CSS 111.0 vs 107.3 KB. **[E]**
- *What answers it:*
  - Gzip bytes before LCP, against the 100 KB budget, on the live homepage.
  - A Slow 4G / 4× CPU median-of-5 table in Milo's PR format.
  - A plan where the sheet is either merged into `libs/c2/styles/styles.css`, which the CSS owner reviews, or dropped.

**3. "Generated code we can't edit is a maintenance trap."**
- acom forbids editing `milo/` and runs `milo-guard` against hand edits. **[E]** acom README; STATUS line 3
- Milo engineers fix production bugs in place, under RCP pressure, through reverts (see the git log). Hotfixes need to land in Milo in minutes, not wait on an outside pipeline. **[I]**
- *What answers it:*
  - Show where a Milo hotfix goes (acom has `docs/decisions/exceptions-and-hotfixes.md`), and that a hand edit is captured back into the contract rather than lost.
  - Better: put the generator's output in Milo as plain, readable JS and CSS that owners *may* edit, with drift reported, not blocked.

**4. "Router-marquee is ours, tuned for months. Prove yours isn't slower."**
- Milo's router-marquee carries specific LCP tricks: the 0.1 px eligibility fix, a deferred hero video, lazy stacked slides, and desktop-only warm-up. **[E]** #6867, #7185
- acom's router-marquee CSS is over its own budget: 2,579 vs 2,385 B gzip. **[E]** `acom/STATUS.md:3`
- An earlier note recorded six requests against Milo's two. That may have been fixed since; verify. **[E]** STATUS:589
- *What answers it:*
  - A field A/B or a 60-load live swap in Milo's table format.
  - An explicit list of each Milo perf fix and how acom keeps it.
  - Start with blocks Milo doesn't hot-tune (pricing bar, What's New) rather than the hero.

**5. "Shared atoms couple blocks; we decouple on purpose."**
- The team duplicates code on purpose to keep blocks apart (#7091). **[E]**
- acom folds atoms into each block at build time. **[E]** `acom/docs/build-a-block.md` per STATUS:145
- That is closer to Milo's model than they'd assume. **[I]**
- *What answers it:* Lead with "atoms are inlined at build; no runtime shared module; one JS and one CSS per block."

**6. "How does it load? We don't want a new loader path."**
- Milo already has `externalLibs`, a sanctioned way to serve named blocks from another base. **[E]** `utils.js:1482-1499`, PR #4833
- It also has `mep.blocks[name]` path overrides. **[E]** `utils.js:1506`
- acom uses drop-ins by Milo block name, and an `export-to-milo.mjs` with add, register and swap steps. **[E]** STATUS:17, 140
- Touching `C2_BLOCKS` or `STATIC_BLOCK_DEPS` in `utils.js` needs milo-core review and a perf cost number (#6961). **[E]**
- *What answers it:* Ship through `externalLibs` (zero `utils.js` change) or MEP for a test page first.

**7. "Contracts and JSON are process overhead in a hot repo."**
- Milo PRs need a Jira link, test URLs, a QA verification and 2 approvals. There is no artifact beyond the code. **[E]** PR template
- An Express developer worried about "extra files per component costing speed". **[E]** acom STATUS:145
- *What answers it:* Keep contracts in the design-system repo, not Milo. Milo receives only `.js` and `.css` files, the same as any block. Show that the PR to Milo looks like a normal Milo PR.

**8. "Milo already has an AI Figma-to-block path."**
- Milo ships `.claude/skills/build-block-from-figma`. It maps to `--s2a-*` tokens from `libs/c2/styles/styles.css` and runs axe-core and Lighthouse. **[E]** `context/milo/.claude/skills/build-block-from-figma/SKILL.md:30,42,429`
- Expect "why not improve that skill?" **[I]**
- *What answers it:* Position acom's contracts and checks (drift, overlays within 1 px, motion, a11y floor, budgets) as *inputs* that skill could read, not a rival pipeline.

## 5. What they'd want to see in a proposal

- **Format: a Milo PR, not a deck.** [I, from how decisions get made in PR threads]
  - Use the template: Jira link and before/after test URLs on `aem.page` with `?martech=off` and `?milolibs=<branch>`. **[E]** `pull_request_template.md`, CONTRIBUTING
- **Proof:**
  - A perf table: Fast 4G and Slow 4G, desktop and mobile, 4× CPU, median of 5 cold runs, before and after, plus estimated field p75. **[E]** #7004, #7185
  - A request count and Spectrum/Lit request count, before and after. **[E]** #6947
  - CLS from the layout-shift observer at 1440 and on phone. **[E]** #7139
  - Real-device checks on iPhone Safari and Samsung Chrome. **[E]** #6821
  - Passing unit tests at 90%+ patch coverage, Nala on 3 browsers, and the compat lint. **[E]**
  - A token audit: only existing `--s2a-*` or a mapped set, no primitives, no literals without reason. **[E]** #7091, #7295
- **Rollout they'd accept** [I, from `externalLibs`, MEP and the revert culture]:
  1. One low-risk C2 block behind `externalLibs` or MEP on a draft page. No `utils.js` or global CSS change.
  2. A live A/B with RUM split. Have a revert plan ready.
  3. A token change as a bot-style pinned PR, reviewed by the CSS owner.
  4. Only then the hero. Label it high-impact.
- **Ownership:** who is on CODEOWNERS for `acom-*` blocks, who answers RCP pages, and how a hotfix flows back. Today most C2 blocks have no CODEOWNERS entry, so they'd want this explicit. **[E]** CODEOWNERS:143-145 **[I]**

## 6. Open questions

- Is `helix-psi-check` still a required gate on Milo PRs, or only advisory? It was absent from #7185's checks. Org discussion #997 ("how to get all checks passing") could not be read via `gh`.
- Who is the CSS/platform owner who must sign off on new CSS? CODEOWNERS has no entry for `libs/c2/styles/`.
- Does Milo have a written bytes or request budget per block? None was found in the repo. Budgets seem enforced by review culture plus EDS's 100 KB rule.
- What do Jira MWPW tickets on perf monitoring (MWPW-213701) and C2 CSS policy say? This needs VPN.
- Would milo-core accept `--acom-*` tokens at all, or require renaming into `--s2a-*`? This needs a direct ask.
- Does the homepage team plan to keep the 0.1 px LCP fix, and does acom's marquee reproduce it?
