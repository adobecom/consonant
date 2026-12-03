/* Vendored from @adobe/spectrum-wc@2.0.0-beta.6 — components/progress-bar/ProgressBar.js.
   Not ours and not edited. Staged here only so the code-evidence extractor can
   read it; the evidence records a hash, so an upstream change shows up as stale
   rather than silently drifting. Regenerate with: npm run pull -w @s2a/spectrum2 */
import e from "../../stylesheets/_lit-styles/linear-progress-base.js";
import t from "./progress-bar.js";
import { html as n, nothing as r } from "lit";
import { ifDefined as i } from "lit/directives/if-defined.js";
import { ProgressBarBase as a } from "@adobe/spectrum-wc-core/components/progress-bar";
//#region components/progress-bar/ProgressBar.ts
var o = class extends a {
	static get styles() {
		return [e, t];
	}
	render() {
		let e = this.hasLabelSlotContent, t = this.hasDescriptionSlotContent, a = this.indeterminate, o = this.sanitizedMin, s = this.sanitizedMax, c = this.clampedValue, l = this.formattedValue, u = this.fillPercent, d = e ? this.labelContainerId : void 0, f = !e && this.accessibleLabel ? this.accessibleLabel : void 0, p = t ? this.descriptionContainerId : void 0;
		return n`
      <div
        class="swc-LinearProgress"
        role="progressbar"
        aria-valuemin=${a ? r : o}
        aria-valuemax=${a ? r : s}
        aria-valuenow=${a ? r : c}
        aria-valuetext=${a ? r : l}
        aria-labelledby=${i(d)}
        aria-label=${i(f)}
        aria-describedby=${i(p)}
      >
        ${e ? n`
              <span
                id=${this.labelContainerId}
                class="swc-LinearProgress-label"
              >
                <slot name="label"></slot>
              </span>
            ` : r}
        ${a ? r : n`
              <span class="swc-LinearProgress-value">${l}</span>
            `}
        <div class="swc-LinearProgress-track">
          <div
            class="swc-LinearProgress-fill"
            style=${i(a ? void 0 : `inline-size: ${u}%;`)}
          ></div>
        </div>
        ${t ? n`
              <span
                id=${this.descriptionContainerId}
                class="swc-LinearProgress-description"
              >
                <slot name="description"></slot>
              </span>
            ` : r}
      </div>
    `;
	}
};
//#endregion
export { o as ProgressBar };

//# sourceMappingURL=ProgressBar.js.map