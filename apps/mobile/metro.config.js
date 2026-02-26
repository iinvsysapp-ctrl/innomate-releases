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
	watchFolders: [workspaceRoot, path.resolve(workspaceRoot, "packages")],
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
		sourceExts: [...sourceExts, "svg"],

		nodeModulesPaths: [
			path.resolve(projectRoot, "node_modules"),
			path.resolve(workspaceRoot, "node_modules"),
		],

		extraNodeModules: {
			"@packages/shared": path.resolve(workspaceRoot, "packages/shared"),
			"@repo/auth": path.resolve(workspaceRoot, "packages/auth"),
		},
	},
};

module.exports = mergeConfig(defaultConfig, config);
