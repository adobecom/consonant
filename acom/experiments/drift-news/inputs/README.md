# Drift experiment inputs (News)

- `common/`: what every run gets. The design as read from Figma (`design/`: evidence JSON and a
  picture per width), Milo's live block (`milo/`: its code, its measured layout and scroll motion,
  a picture per width), the authored table, Spectrum 2's full token sheet and the token list,
  adobe.com's shared layer (list), and Spectrum 2's descriptions of Link, Card, Heading, Body, Detail.
- `contract/`: what only the contract arm gets. News's judgment file, News item's judgment and
  derived contract, the decisions record, and the `--acom-news-*` tokens.

In the copies handed to the runs, file paths inside the contract that point at our own build
(`acom/src/blocks/news/…`, its fixtures, the repo scripts) are rewritten to the run's own folders,
so a run is never pointed at our implementation. Nothing else in the contract is changed.
