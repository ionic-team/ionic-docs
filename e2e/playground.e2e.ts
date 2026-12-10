import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';

/** The tab lists of the docs' framework tabs, leaving out the ones in playgrounds. */
const docsFrameworkTabs = (page: Page) =>
  page.locator('[role=tablist][aria-label=Framework]:not(.playground [role=tablist])');

const frameworkTab = (scope: Locator, name: string) =>
  scope.getByRole('tablist', { name: 'Framework' }).getByRole('tab', { name, exact: true });

/** A playground's file panels. The code block holding them is itself the framework tabs' panel. */
const filePanels = (playground: Locator) =>
  playground.locator('.playground__code-block').getByRole('tabpanel', { includeHidden: true });

/**
 * The modal page's "child state" playground, which has several files per framework and no JavaScript code.
 *
 * Its demo only loads once it scrolls into view, and its files change with the framework, so it is found
 * by position rather than by what it contains.
 */
async function openChildStatePlayground(page: Page) {
  await page.goto('api/modal');
  const playgrounds = page.locator('.playground');
  const childState = playgrounds.filter({ has: page.getByRole('tab', { name: 'src/app/child.component.ts' }) });
  await expect(childState).toHaveCount(1);

  const index = await playgrounds.evaluateAll((elements) =>
    elements.findIndex((element) => element.textContent?.includes('src/app/child.component.ts'))
  );
  return playgrounds.nth(index);
}

/**
 * The child state example's folder, read from the Modal page's import, so it moves with the page when a new
 * major becomes current.
 */
function childStateFolder() {
  const page = readFileSync('docs/api/modal.mdx', 'utf8');
  const folder = page.match(/@site\/(static\/usage\/v\d+\/modal\/can-dismiss\/child-state)\//)?.[1];
  if (!folder) {
    throw new Error('docs/api/modal.mdx no longer imports the child state example from static/usage.');
  }
  return folder;
}

/** The source of an example file, as written in its Markdown code fence. */
function readExampleFile(path: string) {
  const markdown = readFileSync(`${childStateFolder()}/${path}`, 'utf8');
  return markdown.replace(/^```\w*\n/, '').replace(/\n```\n*$/, '');
}

test.describe('framework choice', () => {
  test('is shared between the docs tabs and playgrounds, and kept across reloads', async ({ page }) => {
    await page.goto('api/alert');
    const docsTabs = docsFrameworkTabs(page).first();
    const playground = page.locator('.playground').first();

    await docsTabs.getByRole('tab', { name: 'React', exact: true }).click();
    await expect(frameworkTab(playground, 'React')).toHaveAttribute('aria-selected', 'true');

    await frameworkTab(playground, 'Vue').click();
    await expect(docsTabs.getByRole('tab', { name: 'Vue', exact: true })).toHaveAttribute('aria-selected', 'true');

    await page.reload();
    await expect(frameworkTab(playground, 'Vue')).toHaveAttribute('aria-selected', 'true');
    await expect(docsTabs.getByRole('tab', { name: 'Vue', exact: true })).toHaveAttribute('aria-selected', 'true');
  });

  test('shows an Angular (Standalone) pick as Angular where there is no Standalone code', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('docusaurus.tab.framework', 'angular-standalone'));
    await page.goto('api/alert');

    await expect(frameworkTab(page.locator('.playground').first(), 'Angular')).toHaveAttribute('aria-selected', 'true');
  });

  test('is ignored by a playground with a default framework', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('docusaurus.tab.framework', 'angular'));
    await page.goto('react/navigation');
    const playground = page.locator('.playground').first();

    await expect(frameworkTab(playground, 'React')).toHaveAttribute('aria-selected', 'true');

    await frameworkTab(playground, 'Angular').click();
    await expect(frameworkTab(playground, 'Angular')).toHaveAttribute('aria-selected', 'true');

    await page.reload();
    await expect(frameworkTab(playground, 'React')).toHaveAttribute('aria-selected', 'true');
  });

  test('is not replaced by a tab that is not a framework', async ({ page }) => {
    await page.goto('utilities/gestures');
    const docsTabs = docsFrameworkTabs(page).first();

    await docsTabs.getByRole('tab', { name: 'React', exact: true }).click();
    await docsTabs.getByRole('tab', { name: 'TypeScript', exact: true }).click();
    await expect(docsTabs.getByRole('tab', { name: 'TypeScript', exact: true })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await page.goto('developing/managing-focus');
    await expect(docsFrameworkTabs(page).first().getByRole('tab', { name: 'React', exact: true })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    await expect(frameworkTab(page.locator('.playground').first(), 'React')).toHaveAttribute('aria-selected', 'true');
  });

  test('is shown before the page loads its scripts', async ({ page }) => {
    await page.addInitScript(() => {
      // Demo frames share the origin, so only the page itself saves the pick.
      if (window === window.top) {
        localStorage.setItem('docusaurus.tab.framework', 'react');
      }
    });
    // Without its bundles, the page stays as the server rendered it.
    await page.route('**/assets/js/**', (route) => route.abort());
    await page.goto('utilities/gestures');

    // The selected look is the only cue before hydration, since `aria-selected` still names the server's default.
    const docsTabs = docsFrameworkTabs(page).first();
    await expect(docsTabs.getByRole('tab', { name: 'React', exact: true })).toHaveCSS('font-weight', '500');
    await expect(docsTabs.getByRole('tab', { name: 'JavaScript', exact: true })).toHaveCSS('font-weight', '400');
    await expect(page.locator('[role=tabpanel][data-framework=react]').first()).toBeVisible();
    await expect(page.locator('[role=tabpanel][data-framework=javascript]').first()).toBeHidden();
    await expect(frameworkTab(page.locator('.playground').first(), 'React')).toHaveCSS('font-weight', '500');
  });

  test('disables a framework the playground has no code for, and skips it with the arrow keys', async ({ page }) => {
    const playground = await openChildStatePlayground(page);

    await expect(frameworkTab(playground, 'JavaScript')).toBeDisabled();

    await frameworkTab(playground, 'Angular').focus();
    await page.keyboard.press('ArrowRight');
    await expect(frameworkTab(playground, 'React')).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(frameworkTab(playground, 'React')).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('file tabs', () => {
  test('show one file at a time', async ({ page }) => {
    const playground = await openChildStatePlayground(page);
    const fileTabs = playground.locator('.playground__tabs');

    await expect(fileTabs.getByRole('tab')).toHaveText([
      'src/app/example.component.html',
      'src/app/example.component.ts',
      'src/app/child.component.html',
      'src/app/child.component.ts',
    ]);
    const panels = filePanels(playground);
    await expect(panels.nth(0)).toBeVisible();

    await fileTabs.getByRole('tab', { name: 'src/app/child.component.ts' }).click();
    await expect(panels.nth(3)).toBeVisible();
    await expect(panels.nth(0)).toBeHidden();
  });

  test('select the first file after switching frameworks', async ({ page }) => {
    const playground = await openChildStatePlayground(page);
    const fileTabs = playground.locator('.playground__tabs');

    await fileTabs.getByRole('tab', { name: 'src/app/child.component.ts' }).click();
    await frameworkTab(playground, 'Vue').click();

    await expect(fileTabs.getByRole('tab', { name: 'src/components/Example.vue' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    await expect(filePanels(playground).nth(0)).toBeVisible();
  });

  test('move focus with the arrow keys and select with Enter', async ({ page }) => {
    const playground = await openChildStatePlayground(page);
    const fileTabs = playground.locator('.playground__tabs');
    const secondTab = fileTabs.getByRole('tab', { name: 'src/app/example.component.ts' });

    await fileTabs.getByRole('tab', { name: 'src/app/example.component.html' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(secondTab).toBeFocused();
    await expect(secondTab).toHaveAttribute('aria-selected', 'false');

    await page.keyboard.press('Enter');
    await expect(secondTab).toHaveAttribute('aria-selected', 'true');
  });
});

test('StackBlitz receives every file of a multi-file example', async ({ page, context }) => {
  // The SDK posts the project to StackBlitz in a new window. Answer it here, so the test stays offline.
  let resolveForm: (form: URLSearchParams) => void;
  const request = new Promise<URLSearchParams>((resolve) => (resolveForm = resolve));
  await context.route('https://stackblitz.com/**', (route) => {
    resolveForm(new URLSearchParams(route.request().postData() ?? ''));
    return route.fulfill({ body: '' });
  });

  const playground = await openChildStatePlayground(page);
  await expect(playground.locator('.playground__tabs')).toBeVisible();

  await playground.getByRole('button', { name: 'Open in StackBlitz' }).click();
  const form = await request;

  for (const [file, source] of [
    ['src/app/example.component.html', 'angular/example_component_html.md'],
    ['src/app/example.component.ts', 'angular/example_component_ts.md'],
    ['src/app/child.component.html', 'angular/child_component_html.md'],
    ['src/app/child.component.ts', 'angular/child_component_ts.md'],
  ]) {
    // A form post sends every line break as CRLF.
    expect(form.get(`project[files][${file}]`)?.replace(/\r\n/g, '\n'), file).toBe(readExampleFile(source));
  }
});

test.describe('mode', () => {
  test('switches the demo and is kept by every playground on the page', async ({ page }) => {
    await page.goto('api/alert');
    const playgrounds = page.locator('.playground');
    const first = playgrounds.first();
    const last = playgrounds.last();

    await first.getByRole('button', { name: 'MD', exact: true }).click();
    await expect(first.getByRole('button', { name: 'MD', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(first.getByRole('button', { name: 'iOS', exact: true })).toHaveAttribute('aria-pressed', 'false');
    await expect(first.locator('iframe[src*="ionic:mode=md"]')).toBeVisible();
    await expect(first.locator('iframe[src*="ionic:mode=ios"]')).toBeHidden();

    // A playground out of view picks up the mode once it scrolls into view.
    await last.scrollIntoViewIfNeeded();
    await expect(last.locator('iframe[src*="ionic:mode=md"]')).toBeVisible();

    await page.reload();
    await first.scrollIntoViewIfNeeded();
    await expect(first.locator('iframe[src*="ionic:mode=md"]')).toBeVisible();
  });

  test('disables the other mode for a playground restricted to one, and skips it with the Tab key', async ({
    page,
  }) => {
    // A stored iOS pick must not override a playground that only runs in MD.
    await page.addInitScript(() => localStorage.setItem('playground_mode', 'ios'));
    await page.goto('api/input');

    // The "fill" playground is the input page's only MD-only playground.
    const playground = page
      .locator('.playground')
      .filter({ has: page.getByRole('button', { name: 'iOS', exact: true, disabled: true }) });
    await playground.scrollIntoViewIfNeeded();

    await expect(playground.locator('iframe[src*="ionic:mode=md"]')).toBeVisible();
    await expect(playground.locator('iframe[src*="ionic:mode=ios"]')).toBeHidden();

    await playground.getByRole('tablist', { name: 'Framework' }).getByRole('tab', { selected: true }).focus();
    await page.keyboard.press('Tab');
    await expect(playground.getByRole('button', { name: 'MD', exact: true })).toBeFocused();
  });
});

test('the demo follows the site theme, including after a reset', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  // `docusaurus serve` redirects `demo.html` to a clean URL without the base path, which loads the home page instead.
  await page.route('**/demo.html*', (route) =>
    route.fulfill({ path: `build${new URL(route.request().url()).pathname.replace(/^\/docs/, '')}` })
  );
  await page.goto('api/alert');
  const playground = page.locator('.playground').first();
  const demo = playground.frameLocator('iframe[src*="ionic:mode=ios"]').locator('html');

  await expect(demo).toHaveClass(/ion-palette-dark/);

  // Marks the demo, so the check below waits for the reloaded one.
  await demo.evaluate((html) => html.setAttribute('data-before-reset', ''));
  await playground.getByRole('button', { name: 'Reset demo' }).click();
  await expect(demo).not.toHaveAttribute('data-before-reset');
  await expect(demo).toHaveClass(/ion-palette-dark/);
});
