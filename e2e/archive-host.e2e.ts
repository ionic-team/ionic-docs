import type { Options as DocsOptions } from '@docusaurus/plugin-content-docs';
import type { Options as PresetOptions } from '@docusaurus/preset-classic';
import { expect, test, type Page } from '@playwright/test';

import config from '../docusaurus.config.js';
import versions from '../versions.json';

/** The newest older version, which the tests serve as if it were archived. */
const ARCHIVED = versions[0];

/** The current version's label in the version dropdown, set on the docs preset. */
const [, preset] = config.presets![0] as [string, PresetOptions];
const CURRENT = (preset.docs as DocsOptions).versions!.current.label!;

const ARCHIVE = `https://ionic-docs-${ARCHIVED}.vercel.app`;
const LIVE = 'https://ionicframework.com';
const LOCAL = 'http://localhost:3100';

/**
 * Serves the local build as if it were the archive host, and stands in for the live site so the
 * test never leaves the machine.
 */
async function serveAsArchive(page: Page) {
  await page.route(`${ARCHIVE}/**`, async (route) => {
    const response = await route.fetch({ url: route.request().url().replace(ARCHIVE, LOCAL) });
    await route.fulfill({ response });
  });
  await page.route(`${LIVE}/**`, (route) => route.fulfill({ contentType: 'text/html', body: '<title>Live</title>' }));
}

/** Opens a page and waits for React, so a click is a client-side navigation rather than a page load. */
async function open(page: Page, url: string) {
  await page.goto(url);
  await expect(page.locator('html[data-has-hydrated=true]')).toBeAttached();
}

async function chooseVersion(page: Page, current: string, next: string) {
  const dropdown = page
    .locator('.navbar .dropdown')
    .filter({ has: page.getByRole('button', { name: current, exact: true }) });
  await dropdown.hover();
  await dropdown.getByRole('link', { name: next, exact: true }).click();
}

test.describe('archive host', () => {
  test.beforeEach(({ page }) => serveAsArchive(page));
  // Requests still in flight when the page closes would otherwise fail the test.
  test.afterEach(({ page }) => page.unrouteAll({ behavior: 'ignoreErrors' }));

  test('keeps links within the archived version on the archive', async ({ page }) => {
    await open(page, `${ARCHIVE}/docs/${ARCHIVED}/api/button`);
    await page.locator('.navbar').getByRole('link', { name: 'Components', exact: true }).click();

    await expect(page).toHaveURL(`${ARCHIVE}/docs/${ARCHIVED}/components`);
    await expect(page).not.toHaveTitle('Live');
  });

  test('sends the version dropdown to the live site', async ({ page }) => {
    await open(page, `${ARCHIVE}/docs/${ARCHIVED}/api/button`);
    await chooseVersion(page, ARCHIVED, CURRENT);

    await expect(page).toHaveURL(`${LIVE}/docs/api/button`);
  });

  test('sends a first load outside the archived version to the live site', async ({ page }) => {
    // Without the site's JavaScript, only the head script can redirect, before the page paints.
    await page.route(`${ARCHIVE}/docs/assets/js/**`, (route) => route.abort());
    await page.goto(`${ARCHIVE}/docs/api/button?q=1#properties`);

    await expect(page).toHaveURL(`${LIVE}/docs/api/button?q=1#properties`);
  });

  test('does nothing on any other host', async ({ page }) => {
    await open(page, `${ARCHIVED}/api/button`);
    await chooseVersion(page, ARCHIVED, CURRENT);

    await expect(page).toHaveURL(`${LOCAL}/docs/api/button`);
  });
});
