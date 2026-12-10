/**
 * Applies the Ionic dev build in `customFields.ionicDevBuild` to the current docs
 * version, the one built from `docs/`.
 *
 * Shares the dev build with the Playground, which installs it in StackBlitz
 * examples. The component-api plugin reads it for the API tables.
 *
 * The playground demos load Ionic from jsDelivr, such as `@ionic/core@9/`, so the
 * built copies point at the dev build instead. `npm start` serves the demos
 * straight from `static/`, so they keep the release there.
 */
const fs = require('fs/promises');
const path = require('path');

module.exports = function (context) {
  const { ionicDevBuild } = context.siteConfig.customFields;
  const classicPreset = context.siteConfig.presets.find((preset) => preset[0] === '@docusaurus/preset-classic');
  // The current version's playgrounds are in `static/usage/<label>`, such as `v9`.
  const { label } = classicPreset[1].docs.versions.current;

  return {
    name: 'docusaurus-plugin-ionic-dev-build',
    async contentLoaded({ actions }) {
      actions.setGlobalData({ ionicDevBuild: ionicDevBuild || null, version: label.slice(1) });
    },
    async postBuild({ outDir }) {
      if (!ionicDevBuild) {
        return;
      }

      const usageDir = path.join(outDir, 'usage', label);
      const files = await fs.readdir(usageDir, { recursive: true });

      await Promise.all(
        files
          .filter((file) => file.endsWith('.html') || file.endsWith('.js'))
          .map(async (file) => {
            const filePath = path.join(usageDir, file);
            const source = await fs.readFile(filePath, 'utf8');
            const updated = source.replace(/@ionic\/core@[^/'"]+\//g, `@ionic/core@${ionicDevBuild}/`);
            if (updated !== source) {
              await fs.writeFile(filePath, updated);
            }
          })
      );
    },
  };
};
