/**
 * Shared button size tokens.
 * Each platform (web/mobile/desktop) can override specific values.
 * Use `responsive` to pick a size set based on the current breakpoint.
 */
export default {
	borderRadius: 30,
	sizes: {
		small: {
			height: 40,
			fontSize: 14,
			paddingHorizontal: 16,
			paddingVertical: 8,
			iconSize: 16,
		},
		medium: {
			height: 50,
			fontSize: 16,
			paddingHorizontal: 24,
			paddingVertical: 12,
			iconSize: 18,
		},
		large: {
			height: 58,
			fontSize: 18,
			paddingHorizontal: 32,
			paddingVertical: 16,
			iconSize: 20,
		},
	},
	inputsField: {
		radius: 20,
	},
	// Responsive size scale per breakpoint (multiplier for heights & paddings)
	responsiveScale: {
		xs: 0.85,
		sm: 0.92,
		md: 1.0,
		lg: 1.05,
		xl: 1.1,
	},
};
