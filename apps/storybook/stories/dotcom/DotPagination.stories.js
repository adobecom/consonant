// adobe.com atom: dot pagination (contract acom.dot-pagination), from S2A's DotPagination, built
// by its own generated code (generated/atoms/dot-pagination). Backlog C2-48.
import '../../../../acom/milo/tokens.css';
import '../../../../acom/milo/styles/acom-shared.css';
import '../../../../acom/generated/atoms/dot-pagination/dot-pagination.tokens.css';
import '../../../../acom/generated/atoms/dot-pagination/dot-pagination.css';
import buildDotPagination from '../../../../acom/generated/atoms/dot-pagination/dot-pagination.js';
import { DARK } from './piece.js';

export default {
  title: 'adobe.com/Atoms/Dot pagination',
  parameters: {
    contract: 'acom.dot-pagination', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "Where a carousel is: one dot per slide, the current one solid white, the others white at 64%. A list, not buttons: the carousel's arrows move it (d-dp-not-buttons, open). The Social Proof carousel uses it." } },
  },
  args: { count: 5, current: 0 },
  argTypes: { count: { control: { type: 'range', min: 2, max: 8 } }, current: { control: { type: 'range', min: 0, max: 7 } } },
  render: ({ count, current }) => {
    const stage = document.createElement('div');
    stage.style.cssText = DARK;
    stage.append(buildDotPagination(count, { current: Math.min(current, count - 1) }).list);
    return stage;
  },
};

export const FiveSlides = { name: 'Five slides, the first current' };
export const ThirdCurrent = { name: 'Third current', args: { current: 2 } };
