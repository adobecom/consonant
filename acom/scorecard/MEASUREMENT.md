# How adobe.com's performance gets measured, all of it

**TL;DR**
- There are two kinds of measurement. **Lab** is a controlled test load: on our machine
  (*local*) or on someone else's servers (*remote*). **Field**, also called **RUM** (real-user
  monitoring), is real people's visits.
- adobe.com is measured by at least eight things, and most aren't in Milo's repo. This page
  lists each one, with how we know, who can see it, and whether the scorecard covers it.
- The scorecard covers local lab, remote lab and public field data. Private field data (Adobe's
  own RUM, analytics vendors, the CDN) needs access from the people who own it. See "Asks".

Last checked 2026-12-02 against `context/milo` and the live homepage, which was loaded in a real
Chrome to see every script and beacon it sends.

## The words

| Word | What it means | Good for | Blind to |
|---|---|---|---|
| **Lab** (synthetic) | A scripted page load under fixed conditions | Comparing two versions fairly; catching a regression before it ships | Real devices, networks, people, tags and personalization |
| **Local lab** | Lab on our machine | Fast, unlimited, runs on every change | Our machine isn't a phone in the field |
| **Remote lab** | Lab on someone else's servers (PageSpeed Insights, WebPageTest) | The same test the rest of the industry quotes | One load at a time; rate limits |
| **Field** / **RUM** | Numbers from real visits | The truth people experience; what Google ranks | Arrives late; only for shipped pages; whole page, so hard to pin on one block |
| **CrUX** | Chrome UX Report: Google's public field data from opted-in Chrome users, 28-day window | What Google Search uses for Core Web Vitals | Chrome only; low-traffic URLs have none |
| **Core Web Vitals** | LCP (loading, good ≤ 2.5 s), INP (response to input, ≤ 200 ms), CLS (visual stability, ≤ 0.1), judged at the 75th percentile of visits | The shared scorecard of the web | — |
| Supporting metrics | FCP (first paint), TTFB (server response), TBT (lab stand-in for INP), Speed Index | Finding *why* a vital is bad | Not ranked by Google |

## Every source we found

| # | Source | Kind | Evidence | Who sees it | In the scorecard |
|---|---|---|---|---|---|
| 1 | **AEM RUM** (Adobe's Operational Telemetry; `sampleRUM`) | Field | `libs/utils/samplerum.js`, started from `libs/scripts/delayed.js` on every page; beacons to `rum.hlx.page`; 1 in 100 page views (1 in 10 on 404s). Its enhancer collects Core Web Vitals including INP, plus errors and clicks. Present on the live homepage. | Anyone with the domain key for www.adobe.com, in AEM's RUM Explorer | **No: needs the domain key** |
| 2 | **Milo page-perf logging** (LANA) | Field | `libs/utils/logWebVitals.js`; runs only where page metadata says `pageperf=on`. The homepage has `pageperf=on`, `pageperf-rate=20`: 20% of Chrome visits. Sends LCP, CLS, the LCP element and personalization info. No INP. | Whoever reads Adobe's Lana logs | **No: needs access** |
| 3 | **CrUX** | Field, public | Google collects it for every popular site | Anyone, with a free Google API key | Yes: `checks/field.mjs` (needs `GOOGLE_API_KEY`) |
| 4 | **PageSpeed Insights** | Remote lab + CrUX | pagespeed.web.dev; the API runs Lighthouse on Google's servers | Anyone | Yes: `checks/field.mjs` (shared quota without a key) |
| 5 | **Google Search Console**, Core Web Vitals report | Field (CrUX, grouped by URL pattern) | Needs a verified owner of adobe.com | Adobe's SEO team | No: ask |
| 6 | **Contentsquare** | Field (experience analytics) | `t.contentsquare.net/ss/4451/3/uxa.js` on the live homepage. Contentsquare sells a speed / Web Vitals module; whether it's on for this account is unknown. | The account owner (marketing or analytics) | No: ask |
| 7 | **Adobe Experience Platform / Analytics** (Web SDK "alloy", Launch property "ENB \| Global \| AEP") | Field (analytics) | `alloy`, `_satellite` globals; beacons to `www.adobe.com/experienceedge/…/collect` | Adobe's analytics team | No: ask whether page timing is collected |
| 8 | **Akamai** (the CDN) | Edge | Response headers `server: AkamaiGHost` and `server-timing: ak_p`, the edge timing Akamai's mPulse RUM reads. mPulse's own script (boomerang) does **not** load on the page, so there is no mPulse browser RUM. Edge logs and reports live on Adobe's Akamai account. | Adobe's CDN owners | No: ask |
| 9 | **Milo Preflight**, Performance tab | Authoring rules, in the browser | `libs/blocks/preflight/checks/performance.js`: LCP element, one block in the first section, image sizes, video posters, fragments, personalization, placeholders, icons | Authors, page by page | Partly: our floor and gates cover the block; the page rules are a gap |
| 10 | **Nala** (Milo's Playwright tests) | Local lab, functional | axe in 37 tests; no timing, no screenshot comparison | Milo engineers in CI | Covered and extended (accessibility, visual) |
| 11 | **Lighthouse in Milo's repo** | — | Listed as a dependency; no workflow runs it | — | We run it: `checks/lighthouse.mjs` |

Things looked for and **not** found on the live homepage: SpeedCurve, New Relic, Datadog RUM,
Dynatrace, Sentry, a web-vitals library. Tags that load but don't measure speed: Qualtrics
(surveys), ad and social pixels, Forter (fraud).

## What the scorecard runs, by kind

| Kind | Check | Compares |
|---|---|---|
| Local lab | `performance.mjs` | Ours vs Milo's own block: LCP, CLS, blocking time, interaction, style + layout, main thread, DOM, bytes; phone (4x slower CPU) and desktop |
| Local lab | `lighthouse.mjs` | Ours vs Milo's own: Lighthouse scores and timings, simulated phone and desktop (1350 wide) |
| Local lab | `stability.mjs` | Ours vs Milo's own: layout shift at 8 widths, 390 to 1920 |
| Local lab | `accessibility.mjs`, `visual.mjs`, `gates.mjs` | axe, pixels, our existing checks |
| Remote lab | `field.mjs` (PageSpeed Insights) | The live homepage as it ships, on Google's servers |
| Field | `field.mjs` (CrUX) | The live homepage and all of www.adobe.com, real Chrome visits, phone and desktop |
| Current Milo | `tokens.mjs` | The S2A token sets (MWPW-206973), kept apart from acom |

## Why lab and field disagree, and why we need both

- The live homepage carries personalization (`target=on`, a MEP manifest), analytics and ad tags.
  Field numbers include all of it. Our lab harness has none of it, so lab numbers isolate the
  block and field numbers show what visitors get.
- Our block has no field data until it ships. Until then, field data is Milo's baseline: the
  number the rebuild has to beat once it's live.
- A lab win that doesn't show up in the field means something on the page outweighs the block.
  That is worth knowing too.

## Asks (to close the gaps)

1. **`GOOGLE_API_KEY`** in `.env`, and as a repo secret for CI. Free, from Google Cloud, with the
   Chrome UX Report API and PageSpeed Insights API turned on. Unlocks sources 3 and 4 every night.
2. **The AEM RUM domain key** for www.adobe.com (Milo or AEM team). Unlocks source 1: INP and
   errors from real visits, per page.
3. **Read access to Lana page-perf logs** (source 2), **Search Console** (5), **Contentsquare** (6),
   **AEP page timing** (7) and **Akamai reports** (8). Each answers "is anyone already watching
   this, and what do they see?"
4. When our block is on a public URL (stage or a preview), point `field.mjs` at it: remote lab
   right away, field data once it has traffic.
