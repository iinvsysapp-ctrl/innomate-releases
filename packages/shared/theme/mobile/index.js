import base from "../base";

const mobileTheme = {
	...base,
	typography: {
		...base.typography,
		fontSize: {
			...base.typography.fontSize,
			medium: 15,
			large: 20,
		},
	},
	platform: "mobile",
};

export default mobileTheme;
