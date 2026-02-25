import base from "../base";

const mobileTheme = {
	...base,
	platform: "mobile",
	typography: {
		...base.typography,
		fontSize: {
			...base.typography.fontSize,
			medium: 15,
			large: 20,
			xlarge: 22,
			xxlarge: 26,
			title: 30,
		},
		responsiveScale: {
			xs: 0.88,
			sm: 0.94,
			md: 1.0,
			lg: 1.05,
			xl: 1.1,
		},
	},
	buttons: {
		...base.buttons,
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
				height: 52,
				fontSize: 16,
				paddingHorizontal: 24,
				paddingVertical: 12,
				iconSize: 18,
			},
			large: {
				height: 60,
				fontSize: 18,
				paddingHorizontal: 32,
				paddingVertical: 16,
				iconSize: 20,
			},
		},
		responsiveScale: {
			xs: 0.9,
			sm: 0.95,
			md: 1.0,
			lg: 1.04,
			xl: 1.08,
		},
	},
};

export default mobileTheme;
