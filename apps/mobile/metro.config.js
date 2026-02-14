// const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");

// const defaultConfig = getDefaultConfig(__dirname);

// const {
//  resolver: { sourceExts, assetExts },
// } = getDefaultConfig(__dirname);

// const config = {
//  transformer: {
//   getTransformOptions: async () => ({
//    transform: {
//     experimentalImportSupport: false,
//     inlineRequires: false,
//    },
//   }),
//   babelTransformerPath: require.resolve("react-native-svg-transformer"),
//  },
//  resolver: {
//   assetExts: [...assetExts.filter((ext) => ext !== "svg"), "pem"],
//   sourceExts: [...sourceExts, "png", "js"],
//  },
// };

// module.exports = {
//  resolver: {
//   assetExts: ["pem", "txt", "json", "js"],
//  },
// };

// module.exports = mergeConfig(defaultConfig, config);

// module.exports = {
//  resolver: {
//   assetExts: [...defaultConfig.resolver.assetExts, "pem"],
//   sourceExts: [...sourceExts, "png", "js"],
//  },
//  transformer: {
//   getTransformOptions: async () => ({
//    transform: {
//     experimentalImportSupport: false,
//     inlineRequires: false,
//    },
//   }),
//  },
// };

const path = require("path");
const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");

const defaultConfig = getDefaultConfig(__dirname);

const {
	resolver: { sourceExts, assetExts },
} = defaultConfig;

const config = {
	// Add project root and watch folders for monorepo
	projectRoot: __dirname,
	watchFolders: [
		path.resolve(__dirname, "../../packages"),
		path.resolve(__dirname, "../../node_modules"),
	],

	transformer: {
		getTransformOptions: async () => ({
			transform: {
				experimentalImportSupport: false,
				inlineRequires: false,
			},
		}),
		babelTransformerPath: require.resolve("react-native-svg-transformer"),
	},

	resolver: {
		assetExts: [...assetExts.filter((ext) => ext !== "svg"), "pem", "txt", "json"],
		sourceExts: [...sourceExts, "png", "js", "jsx", "ts", "tsx"],

		// Add node module paths for monorepo
		nodeModulesPaths: [
			path.resolve(__dirname, "node_modules"),
			path.resolve(__dirname, "../../node_modules"),
		],

		// Map the scheduler package
		extraNodeModules: {
			"@packages/scheduler": path.resolve(__dirname, "../../packages/auth"),
		},
	},
};

module.exports = mergeConfig(defaultConfig, config);
