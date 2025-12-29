import base from "../base";

const desktopTheme = {
	...base,
	typography: {
		...base.typography,
		fontSize: {
			...base.typography.fontSize,
			medium: 17,
			large: 24,
			xlarge: 30,
		},
	},
	platform: "desktop",
};

export default desktopTheme;
