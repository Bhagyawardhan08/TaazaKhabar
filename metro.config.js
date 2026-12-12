const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const {builtinModules} = require('module');

const BLOCKED_MODULES = new Set([
  'expo-file-system',
  'expo-modules-core',
  ...builtinModules,
  ...builtinModules.map(m => `node:${m}`),
]);

const config = {
  resolver: {
    resolveRequest: (context, moduleName, platform) => {
      if (BLOCKED_MODULES.has(moduleName)) {
        return {
          type: 'empty',
        };
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);