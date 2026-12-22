# Deep dive: how the contracts work

Transcript of video 3 of 5 (8:39, December 9, 2026). The video is on the board under "Start here". [All transcripts](README.md).

## The contracts: how the homepage is built

This is a deep dive into the contracts behind the adobe.com homepage rebuild. What a contract is, who writes each part, how the build holds the code to it, and what it doesn't do yet.

## A written agreement the build enforces

The short version. A contract is the written agreement for one part of the page: what it's made of, which tokens it uses, how it moves, and what it must never break. People own the judgment. An agent drafts it, a person decides it. Tools read the evidence. The build refuses code that breaks the agreement. Today there are twenty-two contracts of our own, and seventy-two rules, each tied to a check that proves it.

## Three truths, one record

Why bother. Three places each hold part of the truth. The design file says how it should look. Milo's live block says how it behaves today: loading, tracking, accessibility. And Spectrum 2 says which parts already exist. Without one written record, the three drift apart and nobody sees it happen. The contract is that record.

## Three kinds of file, three writers

Each contract is three kinds of file. The defs file is the judgment file. It holds names, choices, reasons, and decisions. It is not written by hand: an agent drafts it from the evidence, and a person reviews it and decides the open questions. Evidence files are written by tools: what the design file says, what Milo's block measures, what Spectrum ships. And the contract itself is derived by the build from those two. The rule: evidence is read, never authored. A contract that can't be derived is refused, not guessed at.

## What Spectrum ships, and what adobe.com uses

Contracts come in two layers. The first says what Spectrum 2 ships: thirteen components, read from Adobe's own code. Their props, their parts, their tokens. The second says what adobe.com uses: twenty-two contracts. Five atoms, nine molecules, seven blocks, and typography. The Contract Book shows any of them: the judgment on the left, the render and the refusals on the right.

## acom.button extends s2.button

Start with the smallest part, an atom. Our button extends Spectrum 2's button. It doesn't copy it. The contract lists only what adobe.com changes: here, the call-to-action label and its padding. Every changed value carries a reason. Spectrum's large label is sixteen pixels; the redesign and Milo both use fourteen. The button's CSS is generated from this file. Nobody writes it by hand.

## Every block says what it's made of

Then the parts build up. An atom goes into a molecule, molecules into a row, rows into a block. Each step has its own contract. Every block carries a composition tree. Products says: the hero is our rich-content contract; the cards are nine product cards; the grid between them is the block's own. A check fails if a block uses a part it doesn't name, or a part doesn't list the blocks that use it.

## A new part has to prove Spectrum lacks it

One rule comes before anything new gets built: Spectrum first. Every piece says where it comes from. If we build our own, the contract must prove Spectrum 2 doesn't have it: what we looked for, where we looked, what we ruled out and why. And when to look again. For the product card, that's when Spectrum's card takes a background picture. Nine pieces carry this proof today.

## Seven sections

A block's contract has seven sections. Pieces, and where each comes from. Layout, at every width, with who signs it off. Motion: what moves, how far, and what happens under reduced motion. An accessibility floor, and the must-keeps from Milo, like lazy loading and tracking labels. A performance budget. And drift: every place we differ from the design, from Milo, or from Spectrum.

## Every rule names the check that proves it

The part that gives a contract teeth: every rule names its check. Here's one from Products. Each card is one link, named by its visible text. And the script that proves it in a real browser. Across the blocks there are fifty-four accessibility rules and eighteen must-keeps. Seventy-two in all. A separate check fails if any rule has no check behind it. Two are proven by eye for now, and the contract says so.

## No raw values in a block

Next, tokens. No block may carry a raw value. Every color, size and gap is a token. Our own layer over Spectrum 2 is thin: one hundred seventy-six tokens. Two primitives, thirty-four semantic, and one hundred forty that belong to a single component. Motion works the same way: six durations, three easings, five recipes. And only transform and opacity may move.

## Break the contract, and the build stops

So what happens when code breaks the contract? The build refuses it. I added one line to the Products stylesheet: a margin of thirteen pixels. The build stopped, and named the line. It refuses six things: a raw value with no reason, a token nobody defines, motion that isn't a motion token, a missing reduced-motion rule, a piece the code never names, and a file over its budget.

## The limit is Milo's own file size

That last one is the budget. Each block's limit is the size of Milo's own files for the same block, compressed. We may not ship more than Milo does. Products: eleven hundred six bytes of script against a limit of eleven eighty-one. The category router sits exactly on its limit. One honest gap: the hero's stylesheet, as Milo loads it, is over by a hundred eighty-seven bytes. That's a warning today, and an open call.

## Every difference is named. Some need a person.

Now drift. Whenever our block differs from the design, from Milo, or from Spectrum, the contract names it and says why. There are one hundred ten of these. Forty-five need a person to decide. Each has the question, who decides, and our recommendation. Thirty-three are waiting, eleven came back go, one no-go. A script turns them into one sheet per decider, so a review is a list of yes-or-no questions.

## One command, 22 checks

All of this runs from one command. Twenty-two checks. Five need no browser and take seconds: unit tests, contracts derive cleanly, composition, every rule has a check, and the open decisions. Fourteen run in a real browser: tokens, atoms, type, accessibility, each block's motion against Milo's, and each block against the design. Three run inside Storybook. One failure fails the run.

## Seven stages, a sign-off between each

Here's how a block gets built against its contract. Seven stages. Evidence: measure Milo's live block and read the design. Nothing is typed. Teardown: write the composition tree, and check Spectrum for each piece. Then the judgment is drafted and reviewed, and the block is built, inside the budget. Then overlays, motion, and speed prove it. The board and the work log record it, and the owner signs off between stages.

## Drop-in blocks for Milo

What comes out the other end is what a Milo page loads. Seven block folders, each a script and a stylesheet, and one shared sheet of four and a half kilobytes. Authors change nothing. They keep writing Milo's tables with Milo's block names. And none of the contract ships. It stays in the repo, as the record and the gate.

## What the contracts don't do yet

Now what the contracts don't do yet. Atoms are generated from their contracts. Blocks are not: block code is written, by a person or an agent, and checked against the contract. Every one of our contracts is still marked draft, not yet reviewed by a second person. The full set of checks runs on one machine. The nightly run in CI is still red on four timing lines. And block contracts don't fit the shared schema yet, so their sections live in the judgment file.

## Three things for the contracts

So, what's next for the contracts. Get a second person to review them, starting with the atoms. Move the checks off one machine, so anyone can run the gate. And measure what the contract is worth: build the same block with and without one, and compare. Thanks for watching.
