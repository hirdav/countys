const { addReleaseSigning } = require('../with-release-signing');

const TEMPLATE = `
android {
    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            // Caution! In production, you need to generate your own keystore file.
            signingConfig signingConfigs.debug
            minifyEnabled true
        }
    }
}
`;

describe('with-release-signing', () => {
  it('adds a release signing config fed by environment variables', () => {
    const out = addReleaseSigning(TEMPLATE);
    expect(out).toContain("System.getenv('ANDROID_KEYSTORE_PATH')");
    expect(out).toContain("storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')");
  });

  it('only changes the release build type, and keeps the debug fallback', () => {
    const out = addReleaseSigning(TEMPLATE);
    expect(out).toMatch(/debug \{\s*signingConfig signingConfigs\.debug\s*\}/);
    expect(out).toContain(
      "signingConfig System.getenv('ANDROID_KEYSTORE_PATH') ? signingConfigs.release : signingConfigs.debug"
    );
  });

  it('is idempotent', () => {
    const once = addReleaseSigning(TEMPLATE);
    expect(addReleaseSigning(once)).toBe(once);
  });

  it('fails loudly if the template changes shape', () => {
    expect(() => addReleaseSigning('android { }')).toThrow(/signingConfigs\.debug/);
  });
});
