import { expect, test, type Locator } from '@playwright/test';

/** The left edge of each tab in a tab list. */
const tabPositions = (tabList: Locator) =>
  tabList.getByRole('tab').evaluateAll((tabs) => tabs.map((tab) => tab.getBoundingClientRect().left));

test.describe('docs tabs', () => {
  for (const { source, path } of [
    { source: 'tab items', path: 'deployment/app-store' },
    { source: 'a values prop', path: 'theming/dark-mode' },
  ]) {
    test(`stay in place when one is selected, with labels from ${source}`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const tabList = page.locator('ul.tabs:not(.playground__tabs)').first();
      const before = await tabPositions(tabList);

      await tabList.getByRole('tab').last().click();
      await expect(tabList.getByRole('tab').last()).toHaveAttribute('aria-selected', 'true');
      expect(await tabPositions(tabList)).toEqual(before);
    });
  }
});
