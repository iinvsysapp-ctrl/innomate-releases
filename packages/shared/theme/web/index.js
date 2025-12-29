import base from "../base";

const webTheme = {
	...base,
	typography: {
		...base.typography,
		fontSize: {
			...base.typography.fontSize,
			medium: 16,
			large: 22,
			xlarge: 26,
		},
	},
	platform: "web",
};

export default webTheme;
