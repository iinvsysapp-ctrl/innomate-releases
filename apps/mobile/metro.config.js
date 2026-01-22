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

const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");

const defaultConfig = getDefaultConfig(__dirname);

const {
 resolver: { sourceExts, assetExts },
} = defaultConfig;

const config = {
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
 },
};

module.exports = mergeConfig(defaultConfig, config);
