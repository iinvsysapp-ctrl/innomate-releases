const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const defaultConfig = getDefaultConfig(projectRoot);

const {
	resolver: { sourceExts, assetExts },
} = defaultConfig;

const config = {
	// Watch all files in the monorepo
	watchFolders: [workspaceRoot],

	transformer: {
		getTransformOptions: async () => ({
			transform: {
				experimentalImportSupport: false,
				inlineRequires: true, // Changed to true for better performance
			},
		}),
		babelTransformerPath: require.resolve("react-native-svg-transformer"),
	},

	resolver: {
		// Asset extensions
		assetExts: [...assetExts.filter((ext) => ext !== "svg"), "pem", "txt", "json"],

		// Source extensions
		sourceExts: [...sourceExts, "svg"],

		// Tell Metro where to find node_modules
		nodeModulesPaths: [
			path.resolve(projectRoot, "node_modules"),
			path.resolve(workspaceRoot, "node_modules"),
		],

		// Disable haste to avoid conflicts in monorepo
		disableHierarchicalLookup: false,

		// Extra node modules for packages
		extraNodeModules: {
			"@packages/shared": path.resolve(workspaceRoot, "packages/shared"),
		},
	},
};

module.exports = mergeConfig(defaultConfig, config);
