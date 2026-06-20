module.exports = {
	presets: ["module:@react-native/babel-preset"],
	plugins: [
		[
			"module:react-native-dotenv",
			{
				moduleName: "@env",
				// Single shared .env at the monorepo root (resolved from apps/mobile)
				path: "../../.env",
			},
		],
		[
			"react-native-reanimated/plugin",
			{
				globals: ["__scanCodes"],
			},
		],
		//   ["react-native-worklets-core/plugin"],
	],
};
