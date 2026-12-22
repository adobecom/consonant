/* Vendored from @adobe/spectrum-wc@2.0.0-beta.6 — components/action-button/ActionButton.js.
   Not ours and not edited. Staged here only so the code-evidence extractor can
   read it; the evidence records a hash, so an upstream change shows up as stale
   rather than silently drifting. Regenerate with: npm run pull -w @s2a/spectrum2 */
import { __decorate as e } from "../../_virtual/_@oxc-project_runtime@0.124.0/helpers/decorate.js";
import t from "../../stylesheets/_lit-styles/pending-spinner.js";
import n from "./action-button.js";
import { html as r } from "lit";
import { property as i, state as a } from "lit/decorators.js";
import { ifDefined as o } from "lit/directives/if-defined.js";
import { classMap as s } from "lit/directives/class-map.js";
import { validateEnum as c } from "@adobe/spectrum-wc-core/utils";
import { ButtonBase as l } from "@adobe/spectrum-wc-core/components/button";
import { PendingMixin as u } from "@adobe/spectrum-wc-core/mixins";
import { ACTION_BUTTON_STATIC_COLORS as d, ACTION_BUTTON_VALID_SIZES as f } from "@adobe/spectrum-wc-core/components/action-button";
//#region components/action-button/ActionButton.ts
var p, m = class extends u(l) {
	constructor(...e) {
		super(...e), this.quiet = !1, this._ariaForwardingInProgress = !1;
	}
	static get observedAttributes() {
		return [
			...super.observedAttributes,
			"aria-haspopup",
			"aria-expanded",
			"aria-disabled"
		];
	}
	attributeChangedCallback(e, t, n) {
		let r = e === "aria-haspopup" || e === "aria-expanded";
		if (!(r && this._ariaForwardingInProgress)) {
			if (r) {
				e === "aria-haspopup" ? this._ariaHasPopup = n == null ? void 0 : n : this._ariaExpanded = n == null ? void 0 : n, n !== null && (this._ariaForwardingInProgress = !0, this.removeAttribute(e), this._ariaForwardingInProgress = !1);
				return;
			}
			e === "aria-disabled" && (this._ariaDisabled = n == null ? void 0 : n), super.attributeChangedCallback(e, t, n);
		}
	}
	update(e) {
		e.has("staticColor") && this.staticColor !== void 0 && c(this, {
			prop: "static-color",
			value: this.staticColor,
			valid: d,
			url: "https://spectrum-web-components.adobe.com/?path=/docs/components-action-button--docs"
		}), super.update(e);
	}
	static get styles() {
		return [t, n];
	}
	render() {
		return r`
      <button
        class=${s({
			"swc-ActionButton": !0,
			"swc-ActionButton--hasIcon": this.hasIcon,
			"swc-ActionButton--iconOnly": this.hasIcon && !this.hasLabel,
			"swc-ActionButton--pendingActive": this.pendingActive
		})}
        type="button"
        @click=${this.handleClick}
        ?disabled=${this.disabled}
        aria-disabled=${o(this.pending && !this.disabled ? "true" : this._ariaDisabled)}
        aria-label=${o(this.pending ? this.getPendingAccessibleName() : this.accessibleLabel)}
        aria-haspopup=${o(this._ariaHasPopup)}
        aria-expanded=${o(this._ariaExpanded)}
      >
        <slot name="icon"></slot>
        <span class="swc-ActionButton-label">
          <slot @slotchange=${this.slotText.handleSlotChange}></slot>
        </span>
        ${this.renderPendingState()}
      </button>
    `;
	}
};
p = m, p.VALID_SIZES = f, e([i({
	type: Boolean,
	reflect: !0
})], m.prototype, "quiet", void 0), e([i({
	type: String,
	reflect: !0,
	attribute: "static-color"
})], m.prototype, "staticColor", void 0), e([a()], m.prototype, "_ariaHasPopup", void 0), e([a()], m.prototype, "_ariaExpanded", void 0), e([a()], m.prototype, "_ariaDisabled", void 0);
//#endregion
export { m as ActionButton };

//# sourceMappingURL=ActionButton.js.map