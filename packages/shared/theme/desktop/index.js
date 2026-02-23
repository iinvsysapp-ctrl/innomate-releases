import base from "../base";

const desktopTheme = {
	...base,
	platform: "desktop",
	typography: {
		...base.typography,
		fontSize: {
			...base.typography.fontSize,
			medium: 17,
			large: 24,
			xlarge: 30,
			xxlarge: 34,
			title: 38,
		},
		responsiveScale: {
			xs: 0.8,
			sm: 0.88,
			md: 1.0,
			lg: 1.08,
			xl: 1.15,
		},
	},
	buttons: {
		...base.buttons,
		borderRadius: 10,
		sizes: {
			small: {
				height: 40,
				fontSize: 14,
				paddingHorizontal: 18,
				paddingVertical: 8,
				iconSize: 16,
			},
			medium: {
				height: 50,
				fontSize: 16,
				paddingHorizontal: 26,
				paddingVertical: 12,
				iconSize: 18,
			},
			large: {
				height: 60,
				fontSize: 20,
				paddingHorizontal: 36,
				paddingVertical: 16,
				iconSize: 22,
			},
		},
		responsiveScale: {
			xs: 0.85,
			sm: 0.92,
			md: 1.0,
			lg: 1.06,
			xl: 1.12,
		},
	},
};

export default desktopTheme;
