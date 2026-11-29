/**
 * A link whose address hasn't been supplied yet still renders, pointing at "#", so the design can be tested.
 * Spread the result onto the <a>: it adds data-todo="link" so the pre-launch check can find every one.
 */
export const todoLink = (href: string | undefined) =>
	href ? { href } : { href: "#", "data-todo": "link" };
