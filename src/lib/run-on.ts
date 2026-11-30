/** Testimonials per Run-on page (#11). Change the numbers here only. */
export const PER_PAGE = { desktop: 5, mobile: 3 } as const;

/** Splits a list into pages of `size`, in order; the last page holds the rest. */
export const paginate = <T>(items: readonly T[], size: number): T[][] => {
	const pages: T[][] = [];
	for (let i = 0; i < items.length; i += size) pages.push(items.slice(i, i + size));
	return pages;
};
