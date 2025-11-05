const path = require('path');
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

// Monorepo root
const workspaceRoot = path.resolve(__dirname, '../..');
// Mobile app root
const projectRoot = __dirname;

const config = {
  projectRoot,

  // Watch the monorepo root for shared packages
  watchFolders: [workspaceRoot],

  resolver: {
    // Ensure React Native looks in the mobile app's node_modules first
    nodeModulesPaths: [path.resolve(projectRoot, 'node_modules')],

    // Don't use hierarchical lookup (prevents hoisting issues)
    disableHierarchicalLookup: false,

    // Explicitly map shared packages
    extraNodeModules: {
      '@packages': path.resolve(workspaceRoot, 'packages'),
    },
  },

  server: {
    port: 8081,
  },

  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
