// Reads app.json and changes one thing when asked: the web build's base path.
// The website builds the live demo with EXPO_BASE_URL=/demo so it can be served at /demo/.
module.exports = ({ config }) =>
  process.env.EXPO_BASE_URL
    ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.EXPO_BASE_URL } }
    : config;
