import base from "../base";

const webTheme = {
	...base,
	platform: "web",
	typography: {
		...base.typography,
		fontSize: {
			...base.typography.fontSize,
			medium: 16,
			large: 22,
			xlarge: 26,
			xxlarge: 30,
			title: 34,
		},
		responsiveScale: {
			xs: 0.8,
			sm: 0.9,
			md: 1.0,
			lg: 1.1,
			xl: 1.18,
		},
	},
	buttons: {
		...base.buttons,
		borderRadius: 40,
		sizes: {
			small: {
				height: 38,
				fontSize: 14,
				paddingHorizontal: 16,
				paddingVertical: 8,
				iconSize: 16,
			},
			medium: {
				height: 48,
				fontSize: 16,
				paddingHorizontal: 24,
				paddingVertical: 12,
				iconSize: 18,
			},
			large: {
				height: 56,
				fontSize: 18,
				paddingHorizontal: 32,
				paddingVertical: 16,
				iconSize: 20,
			},
		},
		responsiveScale: {
			xs: 0.82,
			sm: 0.9,
			md: 1.0,
			lg: 1.06,
			xl: 1.12,
		},
	},
};

export default webTheme;
