# Build a block for Milo

Transcript of video 5 of 5 (3:47, December 9, 2026). The video is on the board under "Start here". [All transcripts](README.md).

## Build a block for Milo

How to build a block for Milo with this system. We'll follow News, the smallest block: what is generated, what you decide, and the two files that come out.

## What this is for

First, what this is for. There are two goals. One: adobe.com on one shared system, Spectrum 2, so every page uses the same tokens and parts. Two: contracts, so drift can be measured. A contract is the written record for one block: what the design draws, what Milo's block does today, and what Spectrum already ships. The build checks the code against it. Blocks stay Milo blocks. And this is a proof on the homepage, not a decision.

## One script, one stylesheet. Same as today.

Start with what Milo gets. One script and one stylesheet, the same as any Milo block today. News is about one kilobyte each, and the script has no imports. It is plain JavaScript and CSS. No framework, and nothing from Spectrum at runtime. Authors write the same table they write now. Reusable parts, like a button, are separate files only while we write them. The build folds them in.

## Tools read both truths. Nobody types a number.

Step one is generated. Nobody types a number. One script reads the design straight from Figma: every layer's size, color, type and tokens, at each width. Another measures Milo's own live block at four widths, and records how it moves. That is the evidence. It is read, never typed, and you run it again when the design changes.

## An agent drafts the contract. You answer the questions.

Step two. You do not sit down and write a contract. An agent drafts it from the evidence. It follows a written method that lives in the repo, so the draft has the same sections every time: the parts, the layout, the motion, the accessibility rules, the size limit, and every difference from the design or from Milo. Your part is to review it and answer the open questions. They come as a generated sheet of go or no-go calls. News has four. The build then derives the final contract, and refuses one it cannot derive.

## The block: a function that takes the element

Step three. The block. It is a function that takes the element Milo hands it, exactly like a Milo block. You can write it yourself or have an agent write it from the contract. Either way, the styles use tokens only. A raw value needs a reason written beside it, or the build refuses it. That is what keeps generated code honest.

## Build. Never edit what comes out.

Step four. Build. One command turns the source into the two files Milo loads. You never edit those. Any part the block imports is folded into its one script, and the part's CSS goes into one shared sheet. Then the build weighs the result against Milo's size. A script over the limit is refused.

## Two test pages, then the checks

Steps five and six. Add two test pages with the same authored table: one draws ours, one draws Milo's. Both run on Milo's own loader, untouched. Then run the checks. They compare layout against the design, motion against Milo's, accessibility, and that nothing moves under reduced motion.

## Honest limits

What is still open. Where these files would live in Milo is not decided. That is Milo core's call. This is six blocks on one page, built by one person, with no Milo core review yet. Firefox, and light and dark switching, are not done. The written version, with every file path, is on the board under start here.
