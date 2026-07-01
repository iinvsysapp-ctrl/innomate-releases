const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const defaultConfig = getDefaultConfig(projectRoot);

const {
	resolver: { sourceExts, assetExts },
} = defaultConfig;

const config = {
	projectRoot,

	// ✅ Only one watchFolders
	watchFolders: [workspaceRoot],

	transformer: {
		getTransformOptions: async () => ({
			transform: {
				experimentalImportSupport: false,
				inlineRequires: true,
			},
		}),
		babelTransformerPath: require.resolve("react-native-svg-transformer"),
	},

	resolver: {
		assetExts: [...assetExts.filter((ext) => ext !== "svg"), "pem", "txt", "json"],
		sourceExts: [...sourceExts, "svg"],

		nodeModulesPaths: [
			path.resolve(projectRoot, "node_modules"),
			path.resolve(workspaceRoot, "node_modules"),
		],

		// ✅ Prevent Metro from walking up the tree and finding duplicate modules
		disableHierarchicalLookup: true,

		extraNodeModules: {
			// ✅ THIS is what fixes your useState crash — forces one React for everyone
			react: path.resolve(workspaceRoot, "node_modules/react"),
			"react-native": path.resolve(workspaceRoot, "node_modules/react-native"),
			"react-dom": path.resolve(workspaceRoot, "node_modules/react-dom"),

			// Your existing package aliases
			"@packages/shared": path.resolve(workspaceRoot, "packages/shared"),
			"@repo/auth": path.resolve(workspaceRoot, "packages/auth"),

			// All Lottie animations live in one folder, globally accessible as lottieAssets/<name>.json
			lottieAssets: path.resolve(projectRoot, "assets/Lottie"),
		},
	},
};

module.exports = mergeConfig(defaultConfig, config);
