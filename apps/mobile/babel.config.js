module.exports = {
	presets: ["module:@react-native/babel-preset"],
	plugins: [
		[
			"module:react-native-dotenv",
			{
				moduleName: "@env",
				// Select the env file via ENVFILE (set by the dev:mobile:<env> scripts).
				// Falls back to the base .env when unset.
				path: process.env.ENVFILE || ".env",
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
