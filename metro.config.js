const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add support for .mjs files (required by @iabtcf/core used by google-mobile-ads)
config.resolver.sourceExts.push('mjs');

module.exports = config;
