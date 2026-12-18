# Progress: all six blocks, the whole homepage

Transcript of video 2 of 5 (7:50, December 9, 2026). The video is on the board under "Start here". [All transcripts](README.md).

## The homepage rebuild: where it stands

This is where the adobe.com homepage rebuild on Spectrum 2 stands, as of December ninth. What's built, how each block is checked, what the speed tests show, and what's waiting on a decision.

## Six blocks built. No measurable speed cost.

The short version. Six homepage blocks are now built on Spectrum 2: the whole page, top to bottom. Each one passed the same seven stages, from evidence to the board. On the live homepage, none of them shows a measurable speed cost against Milo's own blocks. And thirty-three design and layout calls are written down, each with who decides it.

## adobe.com/Pages/Homepage, in Storybook

Here's the page as it stands in Storybook, with live content from adobe.com. The router marquee at the top, then the category router, What's New, the Social Proof carousel, and Adobe News. And now Products, the last section. No placeholders are left.

## Seven stages, the same for every block

Every block goes through the same seven stages. Evidence: measure Milo's live block and read the final design. Teardown: break the block into its pieces, and check Spectrum 2 has each one before building anything new. Build, against a size budget taken from Milo's own files. Then overlays against the design, motion against Milo's recording, speed in the lab and on the live page, and finally a chapter on the Figma board.

## Drop-ins: Milo's tables, our code inside

One rule shapes all of it. Our blocks are drop-ins. Authors keep writing Milo's tables, with Milo's block names and section styles. Only the code inside the block changes. So moving a block over needs no authoring work.

## The router marquee, the hero

Block one is the router marquee, the hero at the top of the page. It was the first block through the method, and the first video covers it end to end. Since then it got Spectrum 2's buttons and progress bar, Milo's promotions and prices, and one shared stylesheet that ships with it. All ten of its accessibility rules hold, and its motion matches Figma, sixteen of sixteen.

## The category router

Block two is the category router: five category cards that open on hover. Against the design, forty-one of forty-one measurements land within one pixel at 1440. Its scroll motion matches Milo's, thirteen of thirteen. In the lab, scrolling on a phone takes about a quarter of the work Milo's does, and opening the cards costs less. One open call: it builds more page elements than Milo's, because the design's card carries more.

## What's New

Block three is What's New: a section heading, a featured card, and three cards with videos. It's a drop-in for Milo's base card, and its heading is our rich-content block. It weighs about half of Milo's: five kilobytes in two files, against nearly ten in four. Every piece is within one pixel of the design at 1440, and its motion matches Milo's, thirteen of thirteen. On the live page, it costs nothing measurable.

## Social Proof, the testimonials carousel

The fourth block is Social Proof, the testimonials carousel. It's built on the shared carousel, with Spectrum 2's buttons for the arrows. In the lab it does less work than Milo's on load, and its hover costs less than half. Its files are about a quarter smaller. And the Figma rebuild matches the code within one pixel at all four widths.

## Adobe News

The fifth block is Adobe News. An icon, an eyebrow, and three stories, each with a title, three lines of body, and a quiet read-story link. It's a new molecule, the news item, because Spectrum 2 has no text teaser. It runs Milo's own stagger as the row scrolls in, held to Milo item for item: two hundred thirty-nine of two hundred thirty-nine motion checks. And the design file now has a News Item component, matching the code at every width.

## Products

The sixth and last block is Products. A dark hero over a picture, then nine product cards on frosted glass. The cards are a drop-in for Milo's explore card, and the hero is a new shape of our rich-content block. Spectrum 2 has no frosted glass, so it became two tokens of our own. Every piece lands within one pixel of the design at all four widths, or has a named reason. And its motion matches Milo's: five hundred seventy-seven of five hundred seventy-seven checks.

## Rebuilt from Spectrum 2, measured against the code

That last part matters. Blocks are rebuilt in the design file from Spectrum 2 components, and then measured against the running code. Products is the one still to come. For News, two hundred twenty-four of two hundred twenty-four measurements land within one pixel. Where the code and the design differ on purpose, the difference has a name and a reason.

## Every rule names the check that proves it

Then the gates. Every block has a contract: its pieces, its tokens, its motion, an accessibility floor, and the things it must keep from Milo. Every rule in a contract names the check that proves it. One command runs them all: unit tests, contracts, accessibility in a real browser, motion, overlays, and every story in Storybook. A single failure fails the run.

## Ours against Milo's block, same test page

Speed, first in the lab. For each block we measure the work on load, while scrolling, and on hover, against Milo's block on the same test page. Products: two hundred eight milliseconds of scroll work against Milo's two hundred forty-one. And the frosted glass costs nothing in a real browser. No slow frames anywhere.

## Hero on screen, typical of 60 loads

Then the real test: the live adobe.com homepage. We swap our blocks in on the way in, and load the page sixty times per version, phone and desktop, alternating, with analytics blocked. We time when the hero shows up on screen. With all six blocks ours, the latest run showed five hundred forty-nine milliseconds against Milo's five hundred seventy on desktop, and nine hundred eighteen against nine hundred fifty-six on phone. Every difference sits inside the noise.

## verdict

So here's the claim, in the words we've agreed on. With all six blocks ours, the homepage shows no measurable speed cost against Milo's own blocks on the live adobe.com homepage, phone and desktop, sixty loads each, in lab conditions. Not faster. The same.

## Beyond load time

We also checked that the claim holds beyond load time. The whole page's CSS, with all six blocks ours, is four tenths of a kilobyte heavier than with Milo's, out of a hundred and eight. In Safari's engine, every block draws as it does in Chrome, within two pixels. Still to prove: Firefox, a real iPhone, light and dark as a true theme switch, and real visitor data.

## 0 calls open, 12 answered

What's waiting. Thirty-three calls are open and twelve are answered. Most are design questions, like a quote size on phones, or an eyebrow style that differs at one width. Layout sign-off is Will's. The budgets and shared parts are the owner's. Until each call is made, the code follows the final design.

## Three things next

What's next. First, finish proving the homepage: light and dark, and a full-page scroll test on the live site. Then the other redesign pages, about eleven of them, built in order of the blocks they share. Then the handover: the checks running without one person's machine, and a release path into Milo. Thanks for watching.
