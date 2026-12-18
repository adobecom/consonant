// The words of the dashboard: which measures tell the story, what each means in plain language,
// and which way is better. The numbers come from the scorecard (acom/scorecard/published.json);
// nothing here is a number.

/** Head to head: our router marquee against Milo's own, same test page. */
export const HEAD_TO_HEAD = [
  {
    group: 'Shows up fast',
    why: 'How soon visitors see the hero. Google ranks pages on this.',
    rows: [
      { id: 'performance/lcp-phone', name: 'Main content appears, phone' },
      { id: 'performance/lcp-desktop', name: 'Main content appears, desktop' },
      { id: 'lighthouse/score-phone', name: 'Lighthouse speed score, phone', higher: true },
      { id: 'lighthouse/score-desktop', name: 'Lighthouse speed score, desktop', higher: true },
    ],
  },
  {
    group: 'Responds right away',
    why: 'How long a tap waits before the screen reacts.',
    rows: [
      { id: 'performance/interaction-phone', name: 'Pause button reacts, phone' },
      { id: 'performance/interaction-desktop', name: 'Pause button reacts, desktop' },
    ],
  },
  {
    group: 'Holds still',
    why: 'Content that jumps while loading makes people tap the wrong thing.',
    rows: [
      { id: 'performance/cls-phone', name: 'Layout shift, phone' },
      { id: 'performance/cls-desktop', name: 'Layout shift, desktop' },
    ],
  },
  {
    group: 'Light on the device',
    why: 'Less work and less download means cheaper phones stay smooth.',
    rows: [
      { id: 'performance/main-thread-phone', name: 'All work while loading, phone' },
      { id: 'performance/main-thread-desktop', name: 'All work while loading, desktop' },
      { id: 'performance/render-phone', name: 'Styling and layout work, phone' },
      { id: 'performance/render-desktop', name: 'Styling and layout work, desktop' },
      { id: 'performance/nodes-phone', name: 'Page elements created' },
      { id: 'performance/block-bytes', name: 'Download size' },
    ],
  },
  {
    group: 'Works for everyone',
    why: 'Usable with a keyboard, a screen reader, or low vision.',
    rows: [
      { id: 'lighthouse/a11y-phone', name: 'Lighthouse accessibility score', higher: true },
      { id: 'accessibility/axe-all-phone', name: 'Accessibility problems found' },
    ],
  },
];

/** Within this much, two numbers are "about the same" (or within the check's own margin). */
export const SAME_BAND = 0.05;

/** Why each open item is open, in plain words. Falls back to the scorecard's own note. */
export const OPEN_ITEMS = {
  'performance/render-phone': 'The card labels trim their text to the letter height (a CSS "cap" unit). The browser recomputes that once the web font arrives. Replacing it with a fixed number only moved the cost elsewhere, so it stays until a better trim is chosen.',
  'performance/render-desktop': 'Same cause as on phones: the card labels\' text trim.',
  'performance/block-bytes': 'Not a fair comparison yet. Our block carries its own button, progress bar and lockup styles. Milo\'s block uses the same kind of styles from Milo\'s shared stylesheet, which every page already loads and this number leaves out.',
};

/** Google's Core Web Vitals, judged at the 75th percentile of real visits. */
export const VITALS = [
  { key: 'largest_contentful_paint', name: 'Loading', long: 'Largest contentful paint: when the main content appears', unit: 'ms', good: 2500, poor: 4000 },
  { key: 'interaction_to_next_paint', name: 'Responsiveness', long: 'Interaction to next paint: how long a tap or click waits', unit: 'ms', good: 200, poor: 500 },
  { key: 'cumulative_layout_shift', name: 'Visual stability', long: 'Cumulative layout shift: how much content jumps', unit: '', good: 0.1, poor: 0.25 },
];

export const GATE_NAMES = {
  contracts: 'Contracts are valid',
  'unit-tests': 'Unit tests',
  floor: 'Production behavior kept',
  trim: 'Trimmed CSS looks identical',
  motion: 'Motion matches Figma',
  atoms: 'Shared parts match Milo',
  storybook: 'Storybook renders',
};
