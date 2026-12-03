# Milo harness

Two pages with the same authored content, loaded by Milo's own loader from the submodule
(`context/milo/libs`, served untouched):

- `/ours.html`: the block `acom-router-marquee`, from `out/milo/blocks/` (Spectrum 2 atoms).
- `/milo.html`: Milo's own `router-marquee`, for a side-by-side and for the performance baseline.

Run `npm run build` then `npm run serve:milo` in `acom` (port 6020).
