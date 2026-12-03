/* Vendored from @adobe/spectrum-wc@2.0.0-beta.6 — the shipped type declarations.
   Not ours and not edited. Staged here only so the code-evidence extractor can
   read it; the evidence records a hash, so an upstream change shows up as stale
   rather than silently drifting. Regenerate with: npm run pull -w @s2a/spectrum2 */
/* ---- @adobe/spectrum-wc/dist/components/progress-bar/ProgressBar.d.ts ---- */
import { CSSResultArray, TemplateResult } from 'lit';
import { ProgressBarBase } from '@adobe/spectrum-wc-core/components/progress-bar';
/**
 * A progress bar is a non-focusable, read-only bar that shows the progression of
 * a system operation such as downloading, uploading, or processing. When the
 * completion time is unknown, set `indeterminate` to show a looping animation.
 * The WAI-ARIA `progressbar` role lives on the shadow `.swc-LinearProgress`
 * wrapper; the host carries no ARIA role.
 *
 * @element swc-progress-bar
 * @since 2.0.0-beta.2
 *
 * @example
 * <swc-progress-bar value="60">
 *   <span slot="label">Uploading</span>
 * </swc-progress-bar>
 *
 * @example
 * <swc-progress-bar indeterminate accessible-label="Loading"></swc-progress-bar>
 *
 * @slot label - Visible label for the progress bar. Referenced via
 *               `aria-labelledby` on the shadow `progressbar` role element.
 * @slot description - Additional description text below the progress bar.
 *                     Referenced via `aria-describedby` on the shadow
 *                     `progressbar` role element when assigned nodes are present.
 *
 * @cssprop --swc-linear-progress-fill-color - Color of the bar fill. Defaults to the accent content color token.
 * @cssprop --swc-linear-progress-track-color - Color of the bar track. Defaults to the track color token.
 * @cssprop --swc-linear-progress-text-color - Color of the label and value text. Defaults to the neutral subdued content color token.
 * @cssprop --swc-linear-progress-thickness - Block size of the track and fill. Defaults to the size-specific progress bar thickness token.
 * @cssprop --swc-linear-progress-font-size - Font size of the label and value text. Defaults to the size-specific font size token.
 * @cssprop --swc-linear-progress-top-to-text - Spacing between the bar and the text. Defaults to the size-specific component top-to-text token.
 */
export declare class ProgressBar extends ProgressBarBase {
    static get styles(): CSSResultArray;
    protected render(): TemplateResult;
}

/* ---- @adobe/spectrum-wc-core/dist/components/progress-bar/ProgressBar.base.d.ts ---- */
import { SpectrumElement } from '../../element/index.js';
import { LINEAR_PROGRESS_VALID_SIZES } from '../../mixins/index.js';
declare const ProgressBarBase_base: typeof SpectrumElement & {
    new (...args: any[]): import('../../mixins/index.js').SizedElementInterface;
    prototype: import('../../mixins/index.js').SizedElementInterface;
} & import('../../mixins/index.js').SizedElementConstructor & {
    new (...args: any[]): import('../../mixins/index.js').LinearProgressInterface;
    prototype: import('../../mixins/index.js').LinearProgressInterface;
};
/**
 * A non-focusable, read-only bar that shows task progress (0–100, or a custom
 * range) or an indeterminate loading animation when completion time is unknown.
 * Implements the WAI-ARIA `progressbar` role on the shadow `.swc-LinearProgress`
 * element (the host carries no ARIA).
 *
 * @attribute {ElementSize} size - The size of the progress bar.
 */
export declare abstract class ProgressBarBase extends ProgressBarBase_base {
    /**
     * The size of the progress bar.
     *
     * @default m
     */
    size: (typeof LINEAR_PROGRESS_VALID_SIZES)[number];
    /**
     * When true, the bar runs a looping fill animation and all four
     * `aria-value*` attributes are omitted from the DOM. The visible
     * value text is also omitted.
     *
     * @default false
     */
    indeterminate: boolean;
}
export {};

/* ---- @adobe/spectrum-wc-core/dist/components/progress-bar/ProgressBar.types.d.ts ---- */
/**
 * Copyright 2026 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
export type { LinearProgressInterface, LinearProgressLabelPosition, LinearProgressSize, LinearProgressStaticColor, } from '../../mixins/index.js';

/* ---- @adobe/spectrum-wc-core/dist/mixins/linear-progress-mixin.d.ts ---- */
import { ReactiveElement } from 'lit';
type Constructor<T = Record<string, unknown>> = {
    new (...args: any[]): T;
    prototype: T;
};
export declare const LINEAR_PROGRESS_VALID_SIZES: readonly ["s", "m", "l", "xl"];
export type LinearProgressSize = (typeof LINEAR_PROGRESS_VALID_SIZES)[number];
export declare const LINEAR_PROGRESS_STATIC_COLORS: readonly ["white", "black"];
export type LinearProgressStaticColor = (typeof LINEAR_PROGRESS_STATIC_COLORS)[number];
export declare const LINEAR_PROGRESS_LABEL_POSITIONS: readonly ["top", "side"];
export type LinearProgressLabelPosition = (typeof LINEAR_PROGRESS_LABEL_POSITIONS)[number];
export interface LinearProgressInterface {
    value: number;
    minValue: number;
    maxValue: number;
    accessibleLabel: string;
    valueLabel?: string;
    formatOptions?: Intl.NumberFormatOptions;
    labelPosition: LinearProgressLabelPosition;
    staticColor?: LinearProgressStaticColor;
    readonly sanitizedMin: number;
    readonly sanitizedMax: number;
    readonly clampedValue: number;
    readonly fillPercent: number;
    readonly formattedValue: string;
    readonly hasLabelSlotContent: boolean;
    readonly hasDescriptionSlotContent: boolean;
    readonly labelContainerId: string;
    readonly descriptionContainerId: string;
}
/**
 * Mixin for linear progress components. Owns the typed property
 * declarations, sanitized range + value, locale formatting, light-DOM
 * slot presence tracking (so the shadow-DOM containers and slots can
 * be fully conditional), and the DEBUG accessible-name warning.
 *
 * Intentionally silent on `role` and animation — those stay in each
 * component's own base class.
 */
export declare function LinearProgressMixin<T extends Constructor<ReactiveElement>>(constructor: T): T & Constructor<LinearProgressInterface>;
export {};
