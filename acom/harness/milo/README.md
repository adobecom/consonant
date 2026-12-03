# Milo harness

Two pages with the same authored content, loaded by Milo's own loader from the submodule
(`context/milo/libs`, served untouched):

- `/ours.html`: the block `acom-router-marquee`, from `milo/blocks/`, with the shared Spectrum 2 sheet
  (`milo/styles/acom-shared.css`, served at `/styles/`) linked in the head.
- `/milo.html`: Milo's own `router-marquee`, for a side-by-side and for the performance baseline.

Run `npm run build` then `npm run serve:milo` in `acom` (port 6020).
