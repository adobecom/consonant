# How we test this in Milo, without a Milo PR

Transcript of video 4 of 5 (3:44, December 9, 2026). The video is on the board under "Start here". [All transcripts](README.md).

## How we test this in Milo, without a Milo PR

How we test the Spectrum 2 blocks inside Milo, without a pull request on Milo. What we run, why, and why it holds.

## What this is for

First, what this is for. There are two goals. One: adobe.com on one shared system, Spectrum 2, so every page uses the same tokens and parts. Two: contracts, so drift can be measured. A contract is the written record for one block: what the design draws, what Milo's block does today, and what Spectrum already ships. The build checks the code against it. Blocks stay Milo blocks. And this is a proof on the homepage, not a decision.

## Milo finds a block by its name

First, why it works. Milo finds a block by its name. A div with the class news becomes two addresses: news .js, and news .css. Milo imports the script and calls its default function with that element. That is the whole agreement. So we change only what answers at that address. The loader, the page styles and the content stay Milo's.

## Milo's own loader, two pages per block

Test one runs on Milo's own loader, on our machine. A copy of Milo's main branch, pinned to one commit and never edited. A small consumer script sets the config and calls load area, like any Milo site. Each block gets two pages with the same authored table from the live page. One draws Milo's block, the other ours. Twenty-two checks measure one against the other: layout, motion, accessibility, and file size.

## www.adobe.com, with the block files swapped in the browser

Test two is the real homepage, in Chrome. When the page asks for one of six block files, the browser hands it ours. Everything else loads as it does for a visitor. Sixty loads each way, phone and desktop, taking turns. Every load starts cold, the phone runs on a four times slower processor, and analytics calls are blocked in both. The result: no measurable speed cost.

## The same files, in Milo's own folders

Test three puts the same files in Milo's own folders, on a branch that is not pushed. Three commits. The first adds fifteen files and changes none of Milo's. The second adds seven names to one list in utils. The third, for the demo only, answers six of Milo's blocks with ours. Served from that branch, Milo's own test pages draw our blocks.

## The source lives outside the platform

Why not a pull request? Because the source does not belong in the platform. Contracts and tokens are hand-written, in their own repo. A build checks them. What comes out is two generated files per block, and Milo loads them, as a consumer. A pull request would ask Milo to review generated files before anyone has agreed to the idea.

## Lab, not visitors

What this does not prove. These are lab loads on one machine. No real visitor has seen it. The sixty-load run fills the hero's text in ahead of time on both sides. With the page exactly as authored, merchandising fields included, we have fifteen loads, on the hero alone. Firefox is not checked yet. And nobody on Milo core has reviewed the code.

## Milo's loader already has the hook

Where it could plug in. Milo's loader already has a setting called external libs: a list of block names, and where to load them from. We have not used it yet, and where the files live is Milo core's call. The code and a page on how to build a block are linked from the board, under start here.
