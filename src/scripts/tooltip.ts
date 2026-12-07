/**
 * Decides when a tooltip shows (#52, WCAG 1.4.13): on hover, keyboard focus or tap. It stays while the pointer is
 * over it, and until Esc, a second tap, a tap elsewhere or the trigger losing focus. Graffiti's tooltip gives the
 * look (vendor/graffiti/tooltip.css); `data-open` on the wrapper shows it. One shows at a time.
 */

let shown: HTMLElement | null = null;

const onKeydown = (event: KeyboardEvent) => {
	if (event.key === "Escape") hide();
};

/** iOS Safari doesn't focus a tapped button, so a tap elsewhere is caught here rather than by blur. */
const onPointerdown = (event: PointerEvent) => {
	if (!shown?.contains(event.target as Node)) hide();
};

const hide = () => {
	shown?.removeAttribute("data-open");
	shown = null;
	document.removeEventListener("keydown", onKeydown);
	document.removeEventListener("pointerdown", onPointerdown);
};

const show = (wrapper: HTMLElement) => {
	if (shown !== wrapper) hide();
	shown = wrapper;
	wrapper.setAttribute("data-open", "");
	document.addEventListener("keydown", onKeydown);
	document.addEventListener("pointerdown", onPointerdown);
};

/** Hides this tooltip only, leaving another one alone. */
const dismiss = (wrapper: HTMLElement) => {
	if (shown === wrapper) hide();
};

/** Wraps a button and its tooltip. The caller links the two with `aria-describedby`. */
export const tooltip = (trigger: HTMLButtonElement, tip: HTMLElement) => {
	const wrapper = document.createElement("span");
	wrapper.className = "tooltip";
	wrapper.append(trigger, tip);

	let pointer = "";
	wrapper.addEventListener("pointerenter", (event) => {
		if (event.pointerType === "mouse") show(wrapper);
	});
	wrapper.addEventListener("pointerleave", (event) => {
		if (event.pointerType === "mouse" && document.activeElement !== trigger) dismiss(wrapper);
	});
	trigger.addEventListener("pointerdown", (event) => {
		pointer = event.pointerType;
	});
	// Keyboard focus only: a tap also focuses in some browsers, and its click would then hide the tooltip again.
	trigger.addEventListener("focus", () => {
		if (trigger.matches(":focus-visible")) show(wrapper);
	});
	trigger.addEventListener("blur", () => dismiss(wrapper));
	// A tap or a key press toggles. A mouse click doesn't, as hovering has already shown it.
	trigger.addEventListener("click", (event) => {
		const mouse = event.detail > 0 && pointer === "mouse";
		pointer = "";
		if (!mouse && shown === wrapper) hide();
		else show(wrapper);
	});
	// Pressing on the tooltip itself must not take focus from the button, which would hide it.
	tip.addEventListener("mousedown", (event) => event.preventDefault());

	return wrapper;
};
