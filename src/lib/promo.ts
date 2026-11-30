/** The promo settings in home.yaml (#10): one switch and one code for the promo card and the Pricing note. */
export interface PromoSettings {
	show: boolean;
	label: string;
	code: string;
}

/** The promo to show, or null when it is switched off or has no code. */
export const activePromo = ({ show, label, code }: PromoSettings) => {
	const trimmed = code.trim();
	return show && trimmed ? { label, code: trimmed } : null;
};
