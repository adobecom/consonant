# The platform map: making the next redesign cheap

Transcript of video 6 (December 22, 2026). It walks through the Platform map page on the board, in plain language, for anyone: leadership, design, engineering. Numbers are lab or sampled figures as of December 18–22; the sources are on the Platform map page and in `docs/future-notes/platform-proposal/`. [All transcripts](README.md).

## 1. Why this exists

Adobe.com gets a new look every two or three years, and each one takes about a year to roll out. This is a map of why that is, and what it would take to make the next redesign cheap. It covers what we know, where it hurts, and what still needs to be decided.

## 2. The one idea

Everything here comes back to one idea. The look of a page is written into the page itself. Think of a company letterhead. If every letter had the logo and colors typed in by hand, a new letterhead would mean retyping every letter. That is adobe.com today. So every redesign means going back through every page.

## 3. How a page gets to the site today

Here is how a page gets to the site today. An author writes a document in Word or in Adobe's own editor. Tables in that document become sections of the page, which we call blocks. Milo, Adobe's web platform, turns those documents into pages, right in the visitor's browser. The shared styles, like colors and spacing, come from this team's repository. Change one, and every site that uses it changes the same day.

## 4. How big the job is

How big is the job? Smaller than people think. The sitemaps list about a hundred and fifty-six thousand addresses. But most are translated copies. They come from about fourteen and a half thousand real source pages. Those pages hold about one point eight million blocks. Thirty-four kinds of block cover ninety-five percent of them. And eighty-four percent of blocks carry look instructions typed in by authors: sizes, spacing, even exact colors.

## 5. What a redesign costs

What does a redesign cost? A new look comes about every two and a half years. A new platform every four or five. No old system has been retired on schedule. The current redesign has taken about a hundred engineer-months so far, and after a year it covers under one percent of pages. The next one is expected around twenty twenty-eight. Done the same way, a thousand pages would take about three hundred person-months. With a layer that keeps the look out of the content, about a hundred and seventy. Moving to a new platform, about a thousand.

## 6. Would a different system fix it?

Would a different system fix it? We tested two paths on the same homepage. One: keep Milo, and add a layer of contracts on top. Two: move to a newer setup, a site builder called Astro and an editor called Stacki. In the lab, the Astro page was lighter. But it was doing less: no personalization, no analytics, and it's missing translation and publishing tools. The lesson: where the look lives matters more than which system runs the site.

## 7. The real work: converting the content

So the real work is converting the content. A tool reads each page and turns the typed-in look instructions into a short list of decided choices. Each kind of block gets a contract: a written record of what an author fills in, and how it should look. Tools check pages against it instead of a person. AI only drafts. Every step is checked, and a person approves anything new. About thirty contracts would cover ninety-four percent of blocks. Today there are eight.

## 8. How much needs a person

How much needs a person? We found five hundred and sixteen combinations of block and look word. Once fourteen shared choices are made, rules handle almost all of them. Seventy need someone to decide. That's a few days of design time, and a week or two of engineering. Not a year.

## 9. A pain point from the homepage rebuild

Here's a pain point the homepage rebuild taught us. Milo's own code reaches into blocks in about thirty-six places: personalization tests, analytics, a rule that removes free-trial buttons on Korean pages. It finds blocks by their name or position on the page. If a block is renamed or moved, nothing shows an error. The page looks fine, and the data quietly goes wrong. So any conversion has to keep names and order the same. We now have a check for this, and it already caught two real problems.

## 10. Who has to say yes

Who has to say yes? Three groups can stop this outright: the executive sponsor, the lead of Milo's core team, and the global web platform and search teams. Each group needs something different. Engineers want no extra weight and no surprises. Product teams want nothing to break under them. Designers want the design file to be the truth. Authors want to keep their tools. Nobody has been interviewed yet. That comes first.

## 11. How this could fail

How could this fail? Here are the biggest risks, worst first. No one at Adobe owns it after March fifth. The hidden wiring breaks without anyone noticing. One shared style change restyles every site at once. And we never measure a real saving, or old systems never get switched off. The plan is built to answer these.

## 12. The plan, and what we need

The plan runs to March fifth. In January: name an owner and a sponsor, fix the wiring, and make the shared design decisions. Through February: contracts for the top nineteen blocks, and a converter that reads every page without changing anything. Then a drill: fifty pages redesigned in a safe copy of the site, timed both ways, so the saving is a measured number. To get there, we need read access to the content, a small AI trial, a design lead's time, and half an hour with each team. That's what still needs to be settled.
