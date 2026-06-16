const path = require('path');
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const exclusionList = require(
  require.resolve('metro-config/src/defaults/exclusionList', {
    paths: [path.dirname(require.resolve('@react-native/metro-config'))],
  }),
);

const pluginRoot = path.resolve(__dirname, '../packages/matrix_rn_plugin');

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const escapedPluginRoot = escapeRegExp(pluginRoot);

const config = {
  watchFolders: [pluginRoot],
  resolver: {
    nodeModulesPaths: [
      path.resolve(__dirname, 'node_modules'),
      path.resolve(pluginRoot, 'node_modules'),
    ],
    blockList: exclusionList([
      new RegExp(`${escapedPluginRoot}/node_modules/react-native/.*`),
      new RegExp(`${escapedPluginRoot}/node_modules/react/.*`),
    ]),
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
