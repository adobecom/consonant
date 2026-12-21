# adobe.com redesign and platform cadence (Wayback + public sources)

Collected 2026-12-18 from Wayback CDX/raw snapshots and public Adobe posts. E = evidenced, I = inferred.
web.archive.org began refusing connections partway; only snapshots actually read are reported (2015 missing).

| Generation | Years | Markers | Homepage → deep pages | Old system retired? |
|---|---|---|---|---|
| Static, GoLive | ≤2006 | generator GoLive (E) | n/a | Yes |
| Static master_import CSS | 2007 | (E) | switched Dec 2007–Jan 2008 | Yes |
| /lib/com.adobe/template | 2008–2010 | (E) | 1 month on homepage | Yes |
| wwwimages grid (CS5 era) | ~2010/11–Jul 2013 | (E) | unknown | Yes |
| CQ "dotcom" | Aug/Sep 2013–mid 2014 | /etc/designs/dotcom (E) | ~1 month | Replaced within a year |
| Responsive "ri", then AEM "beagle" | Aug 2014–Oct 2018 | clientlibs/beagle (E); likely reskin Jun 2017 (I) | ~4 months | No: Photoshop still beagle Jun 2018 and Jun 2019 (E) |
| Dexter (AEM, Spectrum CSS, feds nav, Consonant) | Oct 2018–Oct 2023 | dexter, spectrum-Button (E) | homepage Oct 2018, Photoshop Jun 2019–Jun 2020: 8–20 months (I) | Yes, after next cutover |
| Milo on EDS | Oct 2023–now | miloLibs, hlx.page (E) | homepage Oct 3 2023, Photoshop still dexter Dec 2023, EDS by Jun 2024: 3–8 months (E) | Probably (5 deep pages on aem.live Nov 2026) |
| C2 redesign (on EDS) | 2026 | /upp/scripts, explore-card, router-marquee, rich-content (E) | homepage May→Jun 2026; rollout ongoing (I) | n/a |

Averages: platform change about every 3.75 years (about 5 excluding the short 2013 CQ step); visual redesign about every 2.6 years (2008, ~2010/11, 2013, 2014, 2017 (I), 2018, 2023, 2026). Deep pages trailed the homepage by 3–20 months in the two transitions tested (E).

Public dates: Spectrum introduced May 2018; homepage used spectrum-* from Oct 2018 (E). Brand update May 28 2020 (E). Spectrum 2 announced Dec 12 2023 (E). Brand refresh coverage May 2025, no exact launch date (E/I). adobecom/milo created Mar 20 2022; adobecom/homepage Jul 21 2023, now archived (E). A Summit 2024 session listing says EDS runs about 30,000 adobe.com pages in 75+ regions (single community source). Consonant markers on deep pages 2020 and 2023; start ~2019–2020 (I). No public announcement of the 2026 redesign found.

Sources: web.archive.org CDX for adobe.com; adobe.design "designing design systems" story; thinkingbox.com/work/consonant-adobe; blog.adobe.com 2018-05-15 Spectrum, 2020-05-28 brand, 2023-12-12 Spectrum 2; creativebloq Adobe rebrand; Experience League S411 listing; github.com/adobecom/milo wiki; api.github.com repos milo and homepage; aem.live/docs/faq.
