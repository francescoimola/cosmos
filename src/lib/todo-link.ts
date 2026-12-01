/** A link to another site: an absolute http(s) address. */
export const isExternal = (href: string | undefined) => !!href && /^https?:\/\//.test(href);

/** Links to other sites open in a new tab. Spread the result onto the <a> beside its href. */
export const newTab = (href: string | undefined): Record<string, string> =>
	isExternal(href) ? { target: "_blank", rel: "noopener" } : {};

/**
 * A link whose address hasn't been supplied yet still renders, pointing at "#", so the design can be tested.
 * Spread the result onto the <a>: it adds data-todo="link" so the pre-launch check can find every one.
 * A link to another site also opens in a new tab.
 */
export const todoLink = (href: string | undefined) =>
	href ? { href, ...newTab(href) } : { href: "#", "data-todo": "link" };
