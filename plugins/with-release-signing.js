// Expo config plugin: lets a release build be signed with your own keystore
// without committing the generated android/ folder.
//
// When these environment variables are present at build time the release APK
// is signed with that key; when they are absent it falls back to the debug
// keystore that ships with the template, which is fine for sideloading but
// cannot be uploaded to Google Play.
//
//   ANDROID_KEYSTORE_PATH       absolute path to the .keystore / .jks file
//   ANDROID_KEYSTORE_PASSWORD
//   ANDROID_KEY_ALIAS
//   ANDROID_KEY_PASSWORD
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = 'ANDROID_KEYSTORE_PATH';

const RELEASE_SIGNING_CONFIG = `
        release {
            def keystorePath = System.getenv('ANDROID_KEYSTORE_PATH')
            if (keystorePath) {
                storeFile file(keystorePath)
                storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')
                keyAlias System.getenv('ANDROID_KEY_ALIAS')
                keyPassword System.getenv('ANDROID_KEY_PASSWORD')
            }
        }`;

function addReleaseSigning(gradle) {
  if (gradle.includes(MARKER)) return gradle;

  // 1. declare signingConfigs.release right after signingConfigs.debug
  const debugConfig = /signingConfigs\s*\{\s*debug\s*\{[^}]*\}/;
  if (!debugConfig.test(gradle)) {
    throw new Error('with-release-signing: could not find signingConfigs.debug in app/build.gradle');
  }
  let out = gradle.replace(debugConfig, (match) => match + RELEASE_SIGNING_CONFIG);

  // 2. point buildTypes.release at it when a keystore was provided
  const buildTypesAt = out.indexOf('buildTypes {');
  const releaseUse = /(release\s*\{[\s\S]*?signingConfig\s+)signingConfigs\.debug/;
  const tail = out.slice(buildTypesAt);
  if (buildTypesAt === -1 || !releaseUse.test(tail)) {
    throw new Error('with-release-signing: could not find buildTypes.release in app/build.gradle');
  }
  out =
    out.slice(0, buildTypesAt) +
    tail.replace(
      releaseUse,
      `$1System.getenv('${MARKER}') ? signingConfigs.release : signingConfigs.debug`
    );
  return out;
}

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    cfg.modResults.contents = addReleaseSigning(cfg.modResults.contents);
    return cfg;
  });
};

module.exports.addReleaseSigning = addReleaseSigning;
