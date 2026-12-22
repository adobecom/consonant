/* Vendored from @adobe/spectrum-wc@2.0.0-beta.6 — the shipped type declarations.
   Not ours and not edited. Staged here only so the code-evidence extractor can
   read it; the evidence records a hash, so an upstream change shows up as stale
   rather than silently drifting. Regenerate with: npm run pull --prefix acom/source/s2 */
/* ---- @adobe/spectrum-wc/dist/components/accordion/Accordion.d.ts ---- */
import { CSSResultArray, TemplateResult } from 'lit';
import { AccordionBase } from '@adobe/spectrum-wc-core/components/accordion';
/**
 * An accordion component that groups expandable content sections.
 *
 * @element swc-accordion
 * @since 2.0.0-beta.1
 *
 * @example
 * <swc-accordion density="regular">
 *   <swc-accordion-item>
 *     <span slot="label">Section heading</span>
 *     Panel content goes here.
 *   </swc-accordion-item>
 * </swc-accordion>
 *
 * @cssprop --swc-accordion-min-inline-size - Minimum inline size of the accordion.
 */
export declare class Accordion extends AccordionBase {
    static get styles(): CSSResultArray;
    protected render(): TemplateResult;
}

/* ---- @adobe/spectrum-wc/dist/components/accordion/AccordionItem.d.ts ---- */
import { CSSResultArray, TemplateResult } from 'lit';
import { AccordionItemBase } from '@adobe/spectrum-wc-core/components/accordion';
/**
 * An accordion item component that wraps a single expandable content section.
 *
 * @element swc-accordion-item
 * @since 2.0.0-beta.1
 *
 * @fires swc-accordion-item-toggle - Dispatched when the item open state is
 *   toggled. Cancelable; `preventDefault()` reverts the change.
 * @fires swc-open - Dispatched when the item begins opening.
 * @fires swc-close - Dispatched when the item begins closing.
 * @fires swc-after-open - Dispatched after the item has fully opened.
 * @fires swc-after-close - Dispatched after the item has fully closed.
 *
 * @example
 * <swc-accordion-item>
 *   <span slot="label">Section heading</span>
 *   Panel content goes here.
 * </swc-accordion-item>
 *
 * @cssprop --swc-accordion-item-focus-indicator-corner-radius - Corner radius of the focus ring drawn around the header button.
 * @cssprop --swc-accordion-item-header-corner-radius - Corner radius of the header button background.
 * @cssprop --swc-accordion-item-padding-top - Block-start padding of the header button.
 * @cssprop --swc-accordion-item-padding-bottom - Block-end padding of the header button.
 * @cssprop --swc-accordion-item-disclosure-indicator-gap - Gap between the chevron indicator and the header label.
 * @cssprop --swc-accordion-item-edge-to-content-area - Inline padding of the header button.
 * @cssprop --swc-accordion-item-header-font-size - Font size of the header label.
 * @cssprop --swc-accordion-item-content-padding-inline - Inline padding of the content panel.
 * @cssprop --swc-accordion-item-divider-color - Color of the item's top and bottom divider borders.
 */
export declare class AccordionItem extends AccordionItemBase {
    static get styles(): CSSResultArray;
    focus(options?: FocusOptions): void;
    click(): void;
    private handleHeaderKeydown;
    private renderHeadingWrapper;
    protected render(): TemplateResult;
}

/* ---- @adobe/spectrum-wc-core/dist/components/accordion/Accordion.base.d.ts ---- */
import { PropertyValues } from 'lit';
import { SpectrumElement } from '../../element/index.js';
import { AccordionDensity, AccordionHeadingLevel, AccordionSize } from './Accordion.types.js';
declare const AccordionBase_base: typeof SpectrumElement & {
    new (...args: any[]): import('../../mixins/index.js').SizedElementInterface;
    prototype: import('../../mixins/index.js').SizedElementInterface;
} & import('../../mixins/index.js').SizedElementConstructor;
/**
 * Base class for accordion components. Manages item propagation, heading
 * level, density, and the exclusive-open constraint.
 *
 * @attribute {boolean} allowMultiple - Reflected as `allow-multiple`. When set,
 *   multiple items may be open at the same time.
 * @attribute {number} level - Heading level (2–6) applied to every item header.
 *   Values outside that range are clamped.
 * @attribute {AccordionSize} size - Size applied to all items.
 * @attribute {AccordionDensity} density - Vertical spacing between items.
 * @attribute {boolean} quiet - Renders the accordion in its quiet visual variant.
 * @attribute {boolean} disabled - Disables all items in the accordion.
 *
 * @slot - One or more `swc-accordion-item` elements.
 */
export declare abstract class AccordionBase extends AccordionBase_base {
    /**
     * When set, multiple items may be open at the same time. By default only
     * one item can be open.
     */
    allowMultiple: boolean;
    /**
     * Heading level applied to every item header (2–6). Defaults to 3.
     * Values outside that range are clamped.
     */
    level: AccordionHeadingLevel;
    /**
     * Size applied to all items. Defaults to `m`.
     */
    size: AccordionSize;
    /**
     * Controls vertical spacing between items.
     *
     * @default regular
     */
    density: AccordionDensity;
    /**
     * Renders the accordion in its quiet (no-border) visual variant.
     */
    quiet: boolean;
    /**
     * Disables all items in the accordion. Individual items may also be
     * disabled independently.
     */
    disabled: boolean;
    private assignedItems;
    private readonly selectionController;
    protected firstUpdated(changedProperties: PropertyValues): void;
    protected syncAccordionItems(): void;
    protected update(changedProperties: PropertyValues): void;
}
export {};

/* ---- @adobe/spectrum-wc-core/dist/components/accordion/AccordionItem.base.d.ts ---- */
import { PropertyValues } from 'lit';
import { SlotPresenceController } from '../../controllers/slot-presence-controller/index.js';
import { SpectrumElement } from '../../element/index.js';
import { AccordionHeadingLevel, AccordionSize } from './Accordion.types.js';
/**
 * Base class for accordion item components. Manages open/disabled state,
 * heading level (set by the parent accordion), and the toggle event.
 *
 * @attribute {boolean} open - Whether the accordion item panel is expanded.
 * @attribute {boolean} disabled - Whether the accordion item is disabled.
 * @attribute {AccordionSize} size - Size of the item. Inherited from the parent
 *   accordion when slotted; controls the chevron icon when used standalone.
 *
 * @slot label - The heading text for this accordion item.
 * @slot actions - Optional actions rendered adjacent to the heading, outside
 *   the toggle button so they remain independently interactive.
 * @slot - The panel content revealed when the item is open.
 */
export declare abstract class AccordionItemBase extends SpectrumElement {
    /**
     * Observes whether content is slotted into `[slot="actions"]` so the header
     * can conditionally render the actions container.
     *
     * @internal
     */
    protected slotPresence: SlotPresenceController;
    /**
     * Whether the accordion item panel is expanded.
     */
    get open(): boolean;
    set open(value: boolean);
    /**
     * Whether the accordion item is disabled. A disabled item keeps its header
     * in the tab order but blocks toggling.
     */
    disabled: boolean;
    /**
     * The size of the item. Inherited from the parent accordion; controls which
     * chevron icon is displayed. Has no effect when the item is used standalone.
     */
    size?: AccordionSize;
    private _open;
    /**
     * @internal
     * Heading level (2–6) propagated by the parent accordion. Defaults to 3
     * for standalone items.
     */
    protected headingLevel: AccordionHeadingLevel;
    /**
     * @internal
     * Set by the parent accordion when its own `disabled` is true. Causes the
     * item to render as disabled (aria-disabled + inert panel) without clobbering
     * the item's own `disabled` property, so the per-item state is preserved
     * when the accordion is re-enabled.
     */
    protected parentDisabled: boolean;
    /**
     * @internal
     * Whether content is slotted into `[slot="actions"]`. Consumed by the
     * concrete element's `render()` to conditionally render the actions
     * container.
     */
    protected get hasActions(): boolean;
    /**
     * @internal
     * Whether the item may change `open` (expand or collapse). When false, the
     * `open` setter and `toggle()` leave state unchanged.
     */
    protected mayExpand(): boolean;
    private get contentPanel();
    private dispatchAfterEvent;
    private afterEventPending;
    private readonly handleTransitionEnd;
    private readonly handleTransitionCancel;
    /**
     * @internal
     * Toggles the item open state. Guards for disabled, flips `open`, dispatches
     * the toggle event, and reverts if the event is canceled. On success, dispatches
     * `swc-after-open` or `swc-after-close` after the panel height transition ends,
     * or immediately if no transition is active.
     */
    protected toggle(): void;
    /**
     * @internal
     * Synchronizes parent-managed heading level onto the item.
     */
    setManagedHeading(heading: AccordionHeadingLevel): void;
    /**
     * @internal
     * Synchronizes parent-managed disabled state onto the item.
     */
    setManagedParentDisabled(disabled: boolean): void;
    protected firstUpdated(changedProperties: PropertyValues): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
}

/* ---- @adobe/spectrum-wc-core/dist/components/accordion/Accordion.types.d.ts ---- */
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
export declare const ACCORDION_VALID_SIZES: readonly ["s", "m", "l", "xl"];
export type AccordionSize = (typeof ACCORDION_VALID_SIZES)[number];
export declare const ACCORDION_DENSITIES: readonly ["compact", "regular", "spacious"];
export type AccordionDensity = (typeof ACCORDION_DENSITIES)[number];
export declare const ACCORDION_HEADING_LEVELS: readonly [2, 3, 4, 5, 6];
export type AccordionHeadingLevel = (typeof ACCORDION_HEADING_LEVELS)[number];
export declare const SWC_ACCORDION_ITEM_TOGGLE_EVENT = "swc-accordion-item-toggle";
export declare const SWC_ACCORDION_ITEM_OPEN_EVENT = "swc-open";
export declare const SWC_ACCORDION_ITEM_CLOSE_EVENT = "swc-close";
export declare const SWC_ACCORDION_ITEM_AFTER_OPEN_EVENT = "swc-after-open";
export declare const SWC_ACCORDION_ITEM_AFTER_CLOSE_EVENT = "swc-after-close";
