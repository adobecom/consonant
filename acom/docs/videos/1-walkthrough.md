# The walkthrough: the router marquee, end to end

Transcript of video 1 of 5 (10:48, December 3, 2026). The video is on the board under "Start here". [All transcripts](README.md).

## The router marquee, rebuilt on Spectrum 2

This is the router marquee, the big hero at the top of adobe.com, rebuilt on Spectrum 2. I'll walk through how we built it, from the sources all the way to the live homepage, and what the performance tests show.

## Can adobe.com move to Spectrum 2 without a performance hit?

We started with one question. Can adobe.com move to Spectrum 2 without making pages slower, or breaking what works today? That's the performance and regression risk that was raised. Rather than argue it, we built one real block, end to end, and measured it against the one that's live.

## Three sources, one rule between them

Three things feed this work. Spectrum 2, Adobe's design system, used exactly as Adobe ships it. S2A, our earlier system for adobe.com, now in maintenance. We keep its lessons, not its code. And Milo, which runs adobe.com today. The rule between them is simple. Spectrum 2's parts and names win. The Figma design wins where it speaks. And live Milo fills in where the design is silent.

## As Adobe ships it

Spectrum 2 comes in as shipped code, pinned to a version, and never edited. In Storybook, the Spectrum section mounts Adobe's real elements, so what you see is what Spectrum actually renders. Every variant, every size, every state, straight from the source.

## Everything runs on contracts

Everything after that runs on contracts. A contract is a written description of a component: its props, its parts, and the tokens it uses. Tools read the evidence, from the code and from Figma. People write the judgment: names, choices, and the reason for each one. The build combines the two into the contract, and every other file is generated from it. Nobody hand-edits a generated file. If something needs to change, you change the contract and rebuild.

## Where contracts get reviewed and signed off

This is the Contract Book, where contracts get reviewed. On the left, the definitions a person writes. Here, it's Spectrum 2's button. On the right, the contract the build derives from them, checked against a strict shared schema. When something can't be derived, the book refuses it and says why, instead of guessing. When it's right, someone signs it off.

## Broken on purpose: refused, with the reason

Here's the checker at work. I broke two things on purpose. First, I gave the button a Spectrum token that doesn't exist: font size hero. The build refuses it, and says why: that is not a Spectrum 2 token. Second, I pointed the router card at a class the code no longer has. Refused again: that class isn't in the block's styles. So renaming something in code can't drift away silently. A near miss is caught too. A real token, but the wrong one, and the check calls the contract stale until it's rebuilt. Put the files back, and every contract passes again.

## A thin layer on top of Spectrum 2

On top of Spectrum 2 sits a thin layer of our own, called acom. Where Spectrum has a part, we use it, and change only what adobe.com needs. Our button extends Spectrum's button with two small overrides for the call-to-action, and each one records its evidence and its reason. Where Spectrum has no part, like the product lockup, we make our own. Then small pieces build up: the lockup, the router card, and the row of cards along the bottom of the hero.

## Tokens, not raw values

Styles come from tokens. Spectrum 2's tokens do most of the work. Our layer adds just over a hundred adobe.com tokens, like the hero's title size and the dark overlay behind the copy. The rule is strict. Use the meaningful token, never a raw value. And if a raw number is truly needed, its reason is written right next to it.

## The design, rebuilt from Spectrum 2 parts

Figma is the design truth for our own components. This is the homepage hero as designed. And this is the same hero, rebuilt in Figma from Spectrum 2 parts. They match. So the design can be built from Spectrum 2, without inventing new pieces.

## Figma and code move the same way, from one set of tokens

Motion works the same way. How far a slide moves, how long it takes, and its curve are all tokens. The code reads them, the contract names them, and a script writes Figma's keyframes from those same tokens. Then a check compares all three: Figma, Figma's own video render, and the running code. Sixteen out of sixteen checks hold.

## Three Spectrum 2 atoms, live homepage content

Here's the block itself, in Storybook. It's built from three Spectrum 2 atoms: the button, the action button for pause, and the progress bar for the timer. There are stories for desktop, for phone, and for right-to-left languages, all running the live homepage content.

## Every difference is logged, with who decides

Where the design, Spectrum 2, and live Milo disagree, we don't quietly pick one. Every difference is logged as drift, with who decides and why. There are thirty-eight on this block. Some are decided. The router cards follow the design, at two hundred twenty by sixty-seven, not Milo's larger cards. Some are still open, like the button's label size, which is waiting on a decision.

## Each difference is a record, with a decider

Disagreements run through the same system. Each one is a record in the block's definitions: what the design says, what live Milo does, what our code does, and what was measured, on which day. Then the decision: the question in plain words, who decides, a recommendation, and the reason. One command lists what's waiting, by person. Today, thirteen are waiting and six are answered. Nothing gets picked quietly.

## A folder Milo can load, under its own name

To run on adobe.com, the build generates a folder Milo can load, under its own name, so it never collides with Milo's own block. The block's own code has to stay within the size of Milo's block, or the build refuses it. With the Spectrum 2 parts it brings along, the full download is still bigger than Milo's block today, about nineteen kilobytes against fifteen. We also trim the shared styles, then check in a browser that nothing a visitor can see has changed. More than seven thousand element snapshots, and no difference. Here it is on a real Milo page, next to Milo's own block, with the same content.

## Every change passes the same gates

Every change has to pass the same gates. The contracts derive, and match the shared schema. The unit tests pass. The accessibility floor holds: ten things kept from production, at desktop and phone widths. The trimmed styles paint the same as the full ones, motion matches Figma, our atoms match Milo in light and dark, and every story renders in Storybook. The gates run on every pull request that touches this work, and every night. One failure fails the run. All green today.

## Ours against Milo's block, head to head

First test: both blocks on the same test page, with the same content. Ours shows its main content a little sooner on a phone. It builds sixty-two percent fewer page elements. And it scores a hundred for accessibility, against ninety-four. It's worse in two places, styling work and download size, and we know why for both.

## The live homepage, as real visitors get it

Next, the bar we have to clear: real Chrome visitors to the live homepage, over twenty-eight days. On phones, the main content takes three and a half seconds. Good is under two and a half. The page also jumps around on phones far more than adobe.com as a whole. This is Milo's whole page as it ships today, not just the hero.

## Our block, swapped into the real adobe.com

So, the real test. Swap our block into the live adobe.com homepage. A test browser loads the real page, and replaces only Milo's hero with ours, on the way in. Nobody else sees it. Fifteen loads with each block, alternating, on phone and on desktop, exactly as visitors get it, with live prices and the Cyber Monday promotion. Analytics calls are blocked, so test loads stay out of Adobe's data.

## Real problems, caught before launch, all fixed

The live test found real problems, and all of them are fixed. Our block showed three 'Save now' buttons, where Milo's shows one. It downloaded a phone-sized image on desktop that it never used. And Chrome wasn't counting our hero picture as the page's main content. That one was subtle. Chrome treats a picture that fills the whole screen as background. Milo's team had found the same thing, and made their hero a tenth of a pixel shorter. Ours now does the same.

## Ours minus Milo's, typical load

Here's the result. On phones, our hero appears twenty milliseconds after Milo's, on a typical load. On desktop, forty-eight. The live page varies a lot from load to load, so every gap was tested, and both fall well inside that noise. Google's loading score agrees. It now picks the hero picture for both blocks, on every load, with no measurable gap. In plain words: the two blocks load the same.

## It's in the page, not the block

The one change that did beat the noise was in the page, not the block. A 'fetch this first' hint for the hero picture, written into the page's head, made the phone hero about four hundred milliseconds faster. It helps either block the same. Today the hero image is marked to load lazily, so the browser waits for the page's script before it asks for it. A proposal is drafted. The open question is naming the right picture when a promotion takes the first slide.

## No performance hit, with evidence

So, what does this prove? Building the hero on Spectrum 2, this way, costs nothing measurable in speed, on phone or on desktop. And it's lighter and more accessible. What it doesn't prove: that ours is faster. These tests can't see a gap smaller than about ten percent. And it doesn't fix the homepage's slow phone score. Most of that time is spent elsewhere on the page.

## The dashboard and the Figma board

All of this is written down where the team can see it. The scorecard dashboard keeps every run, over time. And the Figma board carries the summary, with the evidence behind each line.

## One block, end to end. Now repeat it.

So, where this goes next. It's one block. The next step is proving the pipeline repeats on the next one. A few decisions are still open: the button style, the layout sign-off, and a country-specific free-trial rule. After that, a real Milo pull request, and real visitor data. Thanks for watching.
