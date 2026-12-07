import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

// Needs the Docusaurus app to load, and these tests only read constants.
vi.mock('@docusaurus/theme-common', () => ({}));

import { FRAMEWORKS, STORAGE_KEY } from './frameworks';

/*
 * The stylesheets and the inline script in `docusaurus.config.js` show the
 * reader's saved framework before the page's scripts load, so they can't import
 * these values and repeat them instead.
 */
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('frameworks outside the page scripts', () => {
  it('lists every framework in the `each-saved-framework` mixin', () => {
    const list = read('../css/_mixins.scss').match(
      /@mixin each-saved-framework \{\s*@each \$framework in ([^{]+)\{/
    )?.[1];

    expect(list?.split(',').map((framework) => framework.trim())).toEqual(FRAMEWORKS.map(({ value }) => value));
  });

  it('reads the same storage key in the inline script', () => {
    expect(read('../../docusaurus.config.js')).toContain(`localStorage.getItem('${STORAGE_KEY}')`);
  });
});
