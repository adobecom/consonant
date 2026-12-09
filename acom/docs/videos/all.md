# All five video transcripts, in one page

Every video on the board's "Start here" section, as text, in order. One file so it can be read straight through or pasted into an LLM in one go. Each video is also on its own page: [index](README.md).

Numbers were right on the date shown; a later video supersedes an earlier one where they differ.

---

# Video 1: The walkthrough: the router marquee, end to end

Video 1 of 5 (10:48, December 3, 2026).

### The router marquee, rebuilt on Spectrum 2

This is the router marquee, the big hero at the top of adobe.com, rebuilt on Spectrum 2. I'll walk through how we built it, from the sources all the way to the live homepage, and what the performance tests show.

### Can adobe.com move to Spectrum 2 without a performance hit?

We started with one question. Can adobe.com move to Spectrum 2 without making pages slower, or breaking what works today? That's the performance and regression risk that was raised. Rather than argue it, we built one real block, end to end, and measured it against the one that's live.

### Three sources, one rule between them

Three things feed this work. Spectrum 2, Adobe's design system, used exactly as Adobe ships it. S2A, our earlier system for adobe.com, now in maintenance. We keep its lessons, not its code. And Milo, which runs adobe.com today. The rule between them is simple. Spectrum 2's parts and names win. The Figma design wins where it speaks. And live Milo fills in where the design is silent.

### As Adobe ships it

Spectrum 2 comes in as shipped code, pinned to a version, and never edited. In Storybook, the Spectrum section mounts Adobe's real elements, so what you see is what Spectrum actually renders. Every variant, every size, every state, straight from the source.

### Everything runs on contracts

Everything after that runs on contracts. A contract is a written description of a component: its props, its parts, and the tokens it uses. Tools read the evidence, from the code and from Figma. People write the judgment: names, choices, and the reason for each one. The build combines the two into the contract, and every other file is generated from it. Nobody hand-edits a generated file. If something needs to change, you change the contract and rebuild.

### Where contracts get reviewed and signed off

This is the Contract Book, where contracts get reviewed. On the left, the definitions a person writes. Here, it's Spectrum 2's button. On the right, the contract the build derives from them, checked against a strict shared schema. When something can't be derived, the book refuses it and says why, instead of guessing. When it's right, someone signs it off.

### Broken on purpose: refused, with the reason

Here's the checker at work. I broke two things on purpose. First, I gave the button a Spectrum token that doesn't exist: font size hero. The build refuses it, and says why: that is not a Spectrum 2 token. Second, I pointed the router card at a class the code no longer has. Refused again: that class isn't in the block's styles. So renaming something in code can't drift away silently. A near miss is caught too. A real token, but the wrong one, and the check calls the contract stale until it's rebuilt. Put the files back, and every contract passes again.

### A thin layer on top of Spectrum 2

On top of Spectrum 2 sits a thin layer of our own, called acom. Where Spectrum has a part, we use it, and change only what adobe.com needs. Our button extends Spectrum's button with two small overrides for the call-to-action, and each one records its evidence and its reason. Where Spectrum has no part, like the product lockup, we make our own. Then small pieces build up: the lockup, the router card, and the row of cards along the bottom of the hero.

### Tokens, not raw values

Styles come from tokens. Spectrum 2's tokens do most of the work. Our layer adds just over a hundred adobe.com tokens, like the hero's title size and the dark overlay behind the copy. The rule is strict. Use the meaningful token, never a raw value. And if a raw number is truly needed, its reason is written right next to it.

### The design, rebuilt from Spectrum 2 parts

Figma is the design truth for our own components. This is the homepage hero as designed. And this is the same hero, rebuilt in Figma from Spectrum 2 parts. They match. So the design can be built from Spectrum 2, without inventing new pieces.

### Figma and code move the same way, from one set of tokens

Motion works the same way. How far a slide moves, how long it takes, and its curve are all tokens. The code reads them, the contract names them, and a script writes Figma's keyframes from those same tokens. Then a check compares all three: Figma, Figma's own video render, and the running code. Sixteen out of sixteen checks hold.

### Three Spectrum 2 atoms, live homepage content

Here's the block itself, in Storybook. It's built from three Spectrum 2 atoms: the button, the action button for pause, and the progress bar for the timer. There are stories for desktop, for phone, and for right-to-left languages, all running the live homepage content.

### Every difference is logged, with who decides

Where the design, Spectrum 2, and live Milo disagree, we don't quietly pick one. Every difference is logged as drift, with who decides and why. There are thirty-eight on this block. Some are decided. The router cards follow the design, at two hundred twenty by sixty-seven, not Milo's larger cards. Some are still open, like the button's label size, which is waiting on a decision.

### Each difference is a record, with a decider

Disagreements run through the same system. Each one is a record in the block's definitions: what the design says, what live Milo does, what our code does, and what was measured, on which day. Then the decision: the question in plain words, who decides, a recommendation, and the reason. One command lists what's waiting, by person. Today, thirteen are waiting and six are answered. Nothing gets picked quietly.

### A folder Milo can load, under its own name

To run on adobe.com, the build generates a folder Milo can load, under its own name, so it never collides with Milo's own block. The block's own code has to stay within the size of Milo's block, or the build refuses it. With the Spectrum 2 parts it brings along, the full download is still bigger than Milo's block today, about nineteen kilobytes against fifteen. We also trim the shared styles, then check in a browser that nothing a visitor can see has changed. More than seven thousand element snapshots, and no difference. Here it is on a real Milo page, next to Milo's own block, with the same content.

### Every change passes the same gates

Every change has to pass the same gates. The contracts derive, and match the shared schema. The unit tests pass. The accessibility floor holds: ten things kept from production, at desktop and phone widths. The trimmed styles paint the same as the full ones, motion matches Figma, our atoms match Milo in light and dark, and every story renders in Storybook. The gates run on every pull request that touches this work, and every night. One failure fails the run. All green today.

### Ours against Milo's block, head to head

First test: both blocks on the same test page, with the same content. Ours shows its main content a little sooner on a phone. It builds sixty-two percent fewer page elements. And it scores a hundred for accessibility, against ninety-four. It's worse in two places, styling work and download size, and we know why for both.

### The live homepage, as real visitors get it

Next, the bar we have to clear: real Chrome visitors to the live homepage, over twenty-eight days. On phones, the main content takes three and a half seconds. Good is under two and a half. The page also jumps around on phones far more than adobe.com as a whole. This is Milo's whole page as it ships today, not just the hero.

### Our block, swapped into the real adobe.com

So, the real test. Swap our block into the live adobe.com homepage. A test browser loads the real page, and replaces only Milo's hero with ours, on the way in. Nobody else sees it. Fifteen loads with each block, alternating, on phone and on desktop, exactly as visitors get it, with live prices and the Cyber Monday promotion. Analytics calls are blocked, so test loads stay out of Adobe's data.

### Real problems, caught before launch, all fixed

The live test found real problems, and all of them are fixed. Our block showed three 'Save now' buttons, where Milo's shows one. It downloaded a phone-sized image on desktop that it never used. And Chrome wasn't counting our hero picture as the page's main content. That one was subtle. Chrome treats a picture that fills the whole screen as background. Milo's team had found the same thing, and made their hero a tenth of a pixel shorter. Ours now does the same.

### Ours minus Milo's, typical load

Here's the result. On phones, our hero appears twenty milliseconds after Milo's, on a typical load. On desktop, forty-eight. The live page varies a lot from load to load, so every gap was tested, and both fall well inside that noise. Google's loading score agrees. It now picks the hero picture for both blocks, on every load, with no measurable gap. In plain words: the two blocks load the same.

### It's in the page, not the block

The one change that did beat the noise was in the page, not the block. A 'fetch this first' hint for the hero picture, written into the page's head, made the phone hero about four hundred milliseconds faster. It helps either block the same. Today the hero image is marked to load lazily, so the browser waits for the page's script before it asks for it. A proposal is drafted. The open question is naming the right picture when a promotion takes the first slide.

### No performance hit, with evidence

So, what does this prove? Building the hero on Spectrum 2, this way, costs nothing measurable in speed, on phone or on desktop. And it's lighter and more accessible. What it doesn't prove: that ours is faster. These tests can't see a gap smaller than about ten percent. And it doesn't fix the homepage's slow phone score. Most of that time is spent elsewhere on the page.

### The dashboard and the Figma board

All of this is written down where the team can see it. The scorecard dashboard keeps every run, over time. And the Figma board carries the summary, with the evidence behind each line.

### One block, end to end. Now repeat it.

So, where this goes next. It's one block. The next step is proving the pipeline repeats on the next one. A few decisions are still open: the button style, the layout sign-off, and a country-specific free-trial rule. After that, a real Milo pull request, and real visitor data. Thanks for watching.

---

# Video 2: Progress: all six blocks, the whole homepage

Video 2 of 5 (7:50, December 9, 2026).

### The homepage rebuild: where it stands

This is where the adobe.com homepage rebuild on Spectrum 2 stands, as of December ninth. What's built, how each block is checked, what the speed tests show, and what's waiting on a decision.

### Six blocks built. No measurable speed cost.

The short version. Six homepage blocks are now built on Spectrum 2: the whole page, top to bottom. Each one passed the same seven stages, from evidence to the board. On the live homepage, none of them shows a measurable speed cost against Milo's own blocks. And thirty-three design and layout calls are written down, each with who decides it.

### adobe.com/Pages/Homepage, in Storybook

Here's the page as it stands in Storybook, with live content from adobe.com. The router marquee at the top, then the category router, What's New, the Social Proof carousel, and Adobe News. And now Products, the last section. No placeholders are left.

### Seven stages, the same for every block

Every block goes through the same seven stages. Evidence: measure Milo's live block and read the final design. Teardown: break the block into its pieces, and check Spectrum 2 has each one before building anything new. Build, against a size budget taken from Milo's own files. Then overlays against the design, motion against Milo's recording, speed in the lab and on the live page, and finally a chapter on the Figma board.

### Drop-ins: Milo's tables, our code inside

One rule shapes all of it. Our blocks are drop-ins. Authors keep writing Milo's tables, with Milo's block names and section styles. Only the code inside the block changes. So moving a block over needs no authoring work.

### The router marquee, the hero

Block one is the router marquee, the hero at the top of the page. It was the first block through the method, and the first video covers it end to end. Since then it got Spectrum 2's buttons and progress bar, Milo's promotions and prices, and one shared stylesheet that ships with it. All ten of its accessibility rules hold, and its motion matches Figma, sixteen of sixteen.

### The category router

Block two is the category router: five category cards that open on hover. Against the design, forty-one of forty-one measurements land within one pixel at 1440. Its scroll motion matches Milo's, thirteen of thirteen. In the lab, scrolling on a phone takes about a quarter of the work Milo's does, and opening the cards costs less. One open call: it builds more page elements than Milo's, because the design's card carries more.

### What's New

Block three is What's New: a section heading, a featured card, and three cards with videos. It's a drop-in for Milo's base card, and its heading is our rich-content block. It weighs about half of Milo's: five kilobytes in two files, against nearly ten in four. Every piece is within one pixel of the design at 1440, and its motion matches Milo's, thirteen of thirteen. On the live page, it costs nothing measurable.

### Social Proof, the testimonials carousel

The fourth block is Social Proof, the testimonials carousel. It's built on the shared carousel, with Spectrum 2's buttons for the arrows. In the lab it does less work than Milo's on load, and its hover costs less than half. Its files are about a quarter smaller. And the Figma rebuild matches the code within one pixel at all four widths.

### Adobe News

The fifth block is Adobe News. An icon, an eyebrow, and three stories, each with a title, three lines of body, and a quiet read-story link. It's a new molecule, the news item, because Spectrum 2 has no text teaser. It runs Milo's own stagger as the row scrolls in, held to Milo item for item: two hundred thirty-nine of two hundred thirty-nine motion checks. And the design file now has a News Item component, matching the code at every width.

### Products

The sixth and last block is Products. A dark hero over a picture, then nine product cards on frosted glass. The cards are a drop-in for Milo's explore card, and the hero is a new shape of our rich-content block. Spectrum 2 has no frosted glass, so it became two tokens of our own. Every piece lands within one pixel of the design at all four widths, or has a named reason. And its motion matches Milo's: five hundred seventy-seven of five hundred seventy-seven checks.

### Rebuilt from Spectrum 2, measured against the code

That last part matters. Blocks are rebuilt in the design file from Spectrum 2 components, and then measured against the running code. Products is the one still to come. For News, two hundred twenty-four of two hundred twenty-four measurements land within one pixel. Where the code and the design differ on purpose, the difference has a name and a reason.

### Every rule names the check that proves it

Then the gates. Every block has a contract: its pieces, its tokens, its motion, an accessibility floor, and the things it must keep from Milo. Every rule in a contract names the check that proves it. One command runs them all: unit tests, contracts, accessibility in a real browser, motion, overlays, and every story in Storybook. A single failure fails the run.

### Ours against Milo's block, same test page

Speed, first in the lab. For each block we measure the work on load, while scrolling, and on hover, against Milo's block on the same test page. Products: two hundred eight milliseconds of scroll work against Milo's two hundred forty-one. And the frosted glass costs nothing in a real browser. No slow frames anywhere.

### Hero on screen, typical of 60 loads

Then the real test: the live adobe.com homepage. We swap our blocks in on the way in, and load the page sixty times per version, phone and desktop, alternating, with analytics blocked. We time when the hero shows up on screen. With all six blocks ours, the latest run showed five hundred forty-nine milliseconds against Milo's five hundred seventy on desktop, and nine hundred eighteen against nine hundred fifty-six on phone. Every difference sits inside the noise.

### verdict

So here's the claim, in the words we've agreed on. With all six blocks ours, the homepage shows no measurable speed cost against Milo's own blocks on the live adobe.com homepage, phone and desktop, sixty loads each, in lab conditions. Not faster. The same.

### Beyond load time

We also checked that the claim holds beyond load time. The whole page's CSS, with all six blocks ours, is four tenths of a kilobyte heavier than with Milo's, out of a hundred and eight. In Safari's engine, every block draws as it does in Chrome, within two pixels. Still to prove: Firefox, a real iPhone, light and dark as a true theme switch, and real visitor data.

### 0 calls open, 12 answered

What's waiting. Thirty-three calls are open and twelve are answered. Most are design questions, like a quote size on phones, or an eyebrow style that differs at one width. Layout sign-off is Will's. The budgets and shared parts are the owner's. Until each call is made, the code follows the final design.

### Three things next

What's next. First, finish proving the homepage: light and dark, and a full-page scroll test on the live site. Then the other redesign pages, about eleven of them, built in order of the blocks they share. Then the handover: the checks running without one person's machine, and a release path into Milo. Thanks for watching.

---

# Video 3: Deep dive: how the contracts work

Video 3 of 5 (8:39, December 9, 2026).

### The contracts: how the homepage is built

This is a deep dive into the contracts behind the adobe.com homepage rebuild. What a contract is, who writes each part, how the build holds the code to it, and what it doesn't do yet.

### A written agreement the build enforces

The short version. A contract is the written agreement for one part of the page: what it's made of, which tokens it uses, how it moves, and what it must never break. People own the judgment. An agent drafts it, a person decides it. Tools read the evidence. The build refuses code that breaks the agreement. Today there are twenty-two contracts of our own, and seventy-two rules, each tied to a check that proves it.

### Three truths, one record

Why bother. Three places each hold part of the truth. The design file says how it should look. Milo's live block says how it behaves today: loading, tracking, accessibility. And Spectrum 2 says which parts already exist. Without one written record, the three drift apart and nobody sees it happen. The contract is that record.

### Three kinds of file, three writers

Each contract is three kinds of file. The defs file is the judgment file. It holds names, choices, reasons, and decisions. It is not written by hand: an agent drafts it from the evidence, and a person reviews it and decides the open questions. Evidence files are written by tools: what the design file says, what Milo's block measures, what Spectrum ships. And the contract itself is derived by the build from those two. The rule: evidence is read, never authored. A contract that can't be derived is refused, not guessed at.

### What Spectrum ships, and what adobe.com uses

Contracts come in two layers. The first says what Spectrum 2 ships: thirteen components, read from Adobe's own code. Their props, their parts, their tokens. The second says what adobe.com uses: twenty-two contracts. Five atoms, nine molecules, seven blocks, and typography. The Contract Book shows any of them: the judgment on the left, the render and the refusals on the right.

### acom.button extends s2.button

Start with the smallest part, an atom. Our button extends Spectrum 2's button. It doesn't copy it. The contract lists only what adobe.com changes: here, the call-to-action label and its padding. Every changed value carries a reason. Spectrum's large label is sixteen pixels; the redesign and Milo both use fourteen. The button's CSS is generated from this file. Nobody writes it by hand.

### Every block says what it's made of

Then the parts build up. An atom goes into a molecule, molecules into a row, rows into a block. Each step has its own contract. Every block carries a composition tree. Products says: the hero is our rich-content contract; the cards are nine product cards; the grid between them is the block's own. A check fails if a block uses a part it doesn't name, or a part doesn't list the blocks that use it.

### A new part has to prove Spectrum lacks it

One rule comes before anything new gets built: Spectrum first. Every piece says where it comes from. If we build our own, the contract must prove Spectrum 2 doesn't have it: what we looked for, where we looked, what we ruled out and why. And when to look again. For the product card, that's when Spectrum's card takes a background picture. Nine pieces carry this proof today.

### Seven sections

A block's contract has seven sections. Pieces, and where each comes from. Layout, at every width, with who signs it off. Motion: what moves, how far, and what happens under reduced motion. An accessibility floor, and the must-keeps from Milo, like lazy loading and tracking labels. A performance budget. And drift: every place we differ from the design, from Milo, or from Spectrum.

### Every rule names the check that proves it

The part that gives a contract teeth: every rule names its check. Here's one from Products. Each card is one link, named by its visible text. And the script that proves it in a real browser. Across the blocks there are fifty-four accessibility rules and eighteen must-keeps. Seventy-two in all. A separate check fails if any rule has no check behind it. Two are proven by eye for now, and the contract says so.

### No raw values in a block

Next, tokens. No block may carry a raw value. Every color, size and gap is a token. Our own layer over Spectrum 2 is thin: one hundred seventy-six tokens. Two primitives, thirty-four semantic, and one hundred forty that belong to a single component. Motion works the same way: six durations, three easings, five recipes. And only transform and opacity may move.

### Break the contract, and the build stops

So what happens when code breaks the contract? The build refuses it. I added one line to the Products stylesheet: a margin of thirteen pixels. The build stopped, and named the line. It refuses six things: a raw value with no reason, a token nobody defines, motion that isn't a motion token, a missing reduced-motion rule, a piece the code never names, and a file over its budget.

### The limit is Milo's own file size

That last one is the budget. Each block's limit is the size of Milo's own files for the same block, compressed. We may not ship more than Milo does. Products: eleven hundred six bytes of script against a limit of eleven eighty-one. The category router sits exactly on its limit. One honest gap: the hero's stylesheet, as Milo loads it, is over by a hundred eighty-seven bytes. That's a warning today, and an open call.

### Every difference is named. Some need a person.

Now drift. Whenever our block differs from the design, from Milo, or from Spectrum, the contract names it and says why. There are one hundred ten of these. Forty-five need a person to decide. Each has the question, who decides, and our recommendation. Thirty-three are waiting, eleven came back go, one no-go. A script turns them into one sheet per decider, so a review is a list of yes-or-no questions.

### One command, 22 checks

All of this runs from one command. Twenty-two checks. Five need no browser and take seconds: unit tests, contracts derive cleanly, composition, every rule has a check, and the open decisions. Fourteen run in a real browser: tokens, atoms, type, accessibility, each block's motion against Milo's, and each block against the design. Three run inside Storybook. One failure fails the run.

### Seven stages, a sign-off between each

Here's how a block gets built against its contract. Seven stages. Evidence: measure Milo's live block and read the design. Nothing is typed. Teardown: write the composition tree, and check Spectrum for each piece. Then the judgment is drafted and reviewed, and the block is built, inside the budget. Then overlays, motion, and speed prove it. The board and the work log record it, and the owner signs off between stages.

### Drop-in blocks for Milo

What comes out the other end is what a Milo page loads. Seven block folders, each a script and a stylesheet, and one shared sheet of four and a half kilobytes. Authors change nothing. They keep writing Milo's tables with Milo's block names. And none of the contract ships. It stays in the repo, as the record and the gate.

### What the contracts don't do yet

Now what the contracts don't do yet. Atoms are generated from their contracts. Blocks are not: block code is written, by a person or an agent, and checked against the contract. Every one of our contracts is still marked draft, not yet reviewed by a second person. The full set of checks runs on one machine. The nightly run in CI is still red on four timing lines. And block contracts don't fit the shared schema yet, so their sections live in the judgment file.

### Three things for the contracts

So, what's next for the contracts. Get a second person to review them, starting with the atoms. Move the checks off one machine, so anyone can run the gate. And measure what the contract is worth: build the same block with and without one, and compare. Thanks for watching.

---

# Video 4: How we test this in Milo, without a Milo PR

Video 4 of 5 (3:44, December 9, 2026).

### How we test this in Milo, without a Milo PR

How we test the Spectrum 2 blocks inside Milo, without a pull request on Milo. What we run, why, and why it holds.

### What this is for

First, what this is for. There are two goals. One: adobe.com on one shared system, Spectrum 2, so every page uses the same tokens and parts. Two: contracts, so drift can be measured. A contract is the written record for one block: what the design draws, what Milo's block does today, and what Spectrum already ships. The build checks the code against it. Blocks stay Milo blocks. And this is a proof on the homepage, not a decision.

### Milo finds a block by its name

First, why it works. Milo finds a block by its name. A div with the class news becomes two addresses: news .js, and news .css. Milo imports the script and calls its default function with that element. That is the whole agreement. So we change only what answers at that address. The loader, the page styles and the content stay Milo's.

### Milo's own loader, two pages per block

Test one runs on Milo's own loader, on our machine. A copy of Milo's main branch, pinned to one commit and never edited. A small consumer script sets the config and calls load area, like any Milo site. Each block gets two pages with the same authored table from the live page. One draws Milo's block, the other ours. Twenty-two checks measure one against the other: layout, motion, accessibility, and file size.

### www.adobe.com, with the block files swapped in the browser

Test two is the real homepage, in Chrome. When the page asks for one of six block files, the browser hands it ours. Everything else loads as it does for a visitor. Sixty loads each way, phone and desktop, taking turns. Every load starts cold, the phone runs on a four times slower processor, and analytics calls are blocked in both. The result: no measurable speed cost.

### The same files, in Milo's own folders

Test three puts the same files in Milo's own folders, on a branch that is not pushed. Three commits. The first adds fifteen files and changes none of Milo's. The second adds seven names to one list in utils. The third, for the demo only, answers six of Milo's blocks with ours. Served from that branch, Milo's own test pages draw our blocks.

### The source lives outside the platform

Why not a pull request? Because the source does not belong in the platform. Contracts and tokens are hand-written, in their own repo. A build checks them. What comes out is two generated files per block, and Milo loads them, as a consumer. A pull request would ask Milo to review generated files before anyone has agreed to the idea.

### Lab, not visitors

What this does not prove. These are lab loads on one machine. No real visitor has seen it. The sixty-load run fills the hero's text in ahead of time on both sides. With the page exactly as authored, merchandising fields included, we have fifteen loads, on the hero alone. Firefox is not checked yet. And nobody on Milo core has reviewed the code.

### Milo's loader already has the hook

Where it could plug in. Milo's loader already has a setting called external libs: a list of block names, and where to load them from. We have not used it yet, and where the files live is Milo core's call. The code and a page on how to build a block are linked from the board, under start here.

---

# Video 5: Build a block for Milo

Video 5 of 5 (3:47, December 9, 2026).

### Build a block for Milo

How to build a block for Milo with this system. We'll follow News, the smallest block: what is generated, what you decide, and the two files that come out.

### What this is for

First, what this is for. There are two goals. One: adobe.com on one shared system, Spectrum 2, so every page uses the same tokens and parts. Two: contracts, so drift can be measured. A contract is the written record for one block: what the design draws, what Milo's block does today, and what Spectrum already ships. The build checks the code against it. Blocks stay Milo blocks. And this is a proof on the homepage, not a decision.

### One script, one stylesheet. Same as today.

Start with what Milo gets. One script and one stylesheet, the same as any Milo block today. News is about one kilobyte each, and the script has no imports. It is plain JavaScript and CSS. No framework, and nothing from Spectrum at runtime. Authors write the same table they write now. Reusable parts, like a button, are separate files only while we write them. The build folds them in.

### Tools read both truths. Nobody types a number.

Step one is generated. Nobody types a number. One script reads the design straight from Figma: every layer's size, color, type and tokens, at each width. Another measures Milo's own live block at four widths, and records how it moves. That is the evidence. It is read, never typed, and you run it again when the design changes.

### An agent drafts the contract. You answer the questions.

Step two. You do not sit down and write a contract. An agent drafts it from the evidence. It follows a written method that lives in the repo, so the draft has the same sections every time: the parts, the layout, the motion, the accessibility rules, the size limit, and every difference from the design or from Milo. Your part is to review it and answer the open questions. They come as a generated sheet of go or no-go calls. News has four. The build then derives the final contract, and refuses one it cannot derive.

### The block: a function that takes the element

Step three. The block. It is a function that takes the element Milo hands it, exactly like a Milo block. You can write it yourself or have an agent write it from the contract. Either way, the styles use tokens only. A raw value needs a reason written beside it, or the build refuses it. That is what keeps generated code honest.

### Build. Never edit what comes out.

Step four. Build. One command turns the source into the two files Milo loads. You never edit those. Any part the block imports is folded into its one script, and the part's CSS goes into one shared sheet. Then the build weighs the result against Milo's size. A script over the limit is refused.

### Two test pages, then the checks

Steps five and six. Add two test pages with the same authored table: one draws ours, one draws Milo's. Both run on Milo's own loader, untouched. Then run the checks. They compare layout against the design, motion against Milo's, accessibility, and that nothing moves under reduced motion.

### Honest limits

What is still open. Where these files would live in Milo is not decided. That is Milo core's call. This is six blocks on one page, built by one person, with no Milo core review yet. Firefox, and light and dark switching, are not done. The written version, with every file path, is on the board under start here.
