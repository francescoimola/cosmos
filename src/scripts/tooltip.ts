/**
 * Decides when a tooltip shows (#52, WCAG 1.4.13): on hover, keyboard focus or tap. It stays while the pointer is
 * over it, and until Esc, a second tap, a tap elsewhere or the trigger losing focus. Graffiti's tooltip gives the
 * look and placing (vendor/graffiti/tooltip.css); `data-open` on the wrapper shows it. One shows at a time.
 */

let shown: HTMLElement | null = null;

const onKeydown = (event: KeyboardEvent) => {
	if (event.key === "Escape") hide();
};

/**
 * A tap elsewhere. iOS Safari doesn't focus a tapped button, so blur can't be relied on. On release, not on press:
 * a touch that turns into a scroll is cancelled and never releases, so scrolling leaves the tooltip up.
 */
const onPointerup = (event: PointerEvent) => {
	if (!shown?.contains(event.target as Node)) hide();
};

const hide = () => {
	shown?.removeAttribute("data-open");
	shown = null;
	document.removeEventListener("keydown", onKeydown);
	document.removeEventListener("pointerup", onPointerup);
};

/**
 * Below the trigger, or above when the viewport has no room below. With anchor positioning the CSS does this on its
 * own (WhatsOn.astro); this is for browsers without it (ADR 9).
 */
const place = (wrapper: HTMLElement) => {
	wrapper.classList.add("bottom");
	if (CSS.supports("anchor-scope", "--tooltip")) return;
	const tip = wrapper.querySelector(".tip")?.getBoundingClientRect();
	if (!tip) return;
	const trigger = wrapper.getBoundingClientRect();
	const noRoomBelow = tip.bottom > document.documentElement.clientHeight;
	if (noRoomBelow && trigger.top >= tip.bottom - trigger.bottom) wrapper.classList.remove("bottom");
};

const show = (wrapper: HTMLElement) => {
	if (shown !== wrapper) hide();
	shown = wrapper;
	wrapper.setAttribute("data-open", "");
	// After it's shown: a closed tooltip has no size to measure.
	place(wrapper);
	document.addEventListener("keydown", onKeydown);
	document.addEventListener("pointerup", onPointerup);
};

/** Hides this tooltip only, leaving another one alone. */
const hideIfShown = (wrapper: HTMLElement) => {
	if (shown === wrapper) hide();
};

/** Wraps a button and its tooltip. The caller links the two with `aria-describedby`. */
export const tooltip = (trigger: HTMLButtonElement, tip: HTMLElement) => {
	const wrapper = document.createElement("span");
	// Graffiti's variant that puts the tooltip below.
	wrapper.className = "tooltip bottom";
	wrapper.append(trigger, tip);

	let pressedWith = "";
	wrapper.addEventListener("pointerenter", (event) => {
		if (event.pointerType === "mouse") show(wrapper);
	});
	wrapper.addEventListener("pointerleave", (event) => {
		if (event.pointerType === "mouse" && document.activeElement !== trigger) hideIfShown(wrapper);
	});
	trigger.addEventListener("pointerdown", (event) => {
		pressedWith = event.pointerType;
	});
	// Keyboard focus only: a tap also focuses in some browsers, and its click would then hide the tooltip again.
	trigger.addEventListener("focus", () => {
		if (trigger.matches(":focus-visible")) show(wrapper);
	});
	trigger.addEventListener("blur", () => hideIfShown(wrapper));
	// A tap or a key press toggles. A mouse click doesn't, as hovering has already shown it.
	trigger.addEventListener("click", (event) => {
		const mouse = event.detail > 0 && pressedWith === "mouse";
		pressedWith = "";
		if (!mouse && shown === wrapper) hide();
		else show(wrapper);
	});
	// Pressing on the tooltip itself must not take focus from the button, which would hide it.
	tip.addEventListener("mousedown", (event) => event.preventDefault());

	return wrapper;
};
