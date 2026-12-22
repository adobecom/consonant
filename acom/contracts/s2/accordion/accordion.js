/* Vendored from @adobe/spectrum-wc@2.0.0-beta.6 — components/accordion/Accordion2.js.
   Not ours and not edited. Staged here only so the code-evidence extractor can
   read it; the evidence records a hash, so an upstream change shows up as stale
   rather than silently drifting. Regenerate with: npm run pull --prefix acom/source/s2 */
import e from "./accordion.js";
import { html as t } from "lit";
import { AccordionBase as n } from "@adobe/spectrum-wc-core/components/accordion";
//#region components/accordion/Accordion.ts
var r = class extends n {
	static get styles() {
		return [e];
	}
	render() {
		return t`
      <div class="swc-Accordion">
        <slot @slotchange=${this.syncAccordionItems}></slot>
      </div>
    `;
	}
};
//#endregion
export { r as Accordion };

//# sourceMappingURL=Accordion2.js.map