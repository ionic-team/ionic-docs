const path = require('path');
const prismic = require('@prismicio/client');

const VERSIONS_JSON = require('./versions.json');

/**
 * Old versions of the Ionic Docs are archived so
 * that we do not need to re-build it every time we deploy.
 * Building a large number of docs sites at once can cause
 * out of memory issues, so archiving old docs sites
 * allow us to keep memory usage and build times low.
 *
 * Note that this file is only for versions of the Ionic Docs
 * that are built with Docusaurus. The
 * Ionic v3 and v4 docs are built with other tools, so those
 * versions are not included here.
 *
 * Note that the urls specified in this file should
 * NOT have a trailing slash otherwise users will
 * briefly get a 404 Page Not Found error before
 * the documentation website loads.
 */
const ARCHIVED_VERSIONS_JSON = require('./versionsArchived.json');

/**
 * This returns an array where each entry is an array
 * containing the version name at index 0 and
 * the archive url at index 1.
 */
const ArchivedVersionsDropdownItems = Object.entries(ARCHIVED_VERSIONS_JSON).slice(0, 5);

const BASE_URL = '/docs';

/** @type {import('@docusaurus/types').Config} */
module.exports = {
  title: 'Ionic Framework',
  tagline:
    'Ionicは、ウェブ開発者のためのアプリプラットフォームです。1つの共有コードベースとオープンなWeb標準を使用して、素晴らしいモバイル、Web、デスクトップアプリケーションのすべてを構築できます。',
  url: 'https://ionicframework.jp',
  baseUrl: `${BASE_URL}/`,
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
    localeConfigs: {
      en: { label: '日本語' },
    },
  },
  /**
   * A broken link or anchor fails the build instead of warning, so a stale
   * cross-reference cannot reach production unnoticed.
   *
   * `build:preview` passes `--locale en`, so a pull request preview only
   * ever checks English. A regression in a translated locale surfaces in
   * the production build, which builds every locale.
   */
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  future: {
    v4: {
      /**
       * Turns off the MDX v1 shims for comments, admonition titles and
       * heading ids. Every page uses the native syntax, so the shims are
       * no-ops, and disabling them means a page that reintroduces the old
       * syntax fails the build now rather than on the upgrade. It becomes
       * the default in v4.
       */
      mdx1CompatDisabledByDefault: true,
      /**
       * Required by the `ssgWorkerThreads` part of `faster`, so it has to
       * be enabled alongside it. It becomes the default in v4.
       */
      removeLegacyPostBuildHeadAttribute: true,
    },
    /**
     * Replaces the Webpack/Babel/Terser toolchain with Rspack/SWC/Lightning
     * CSS, which cuts build times and memory usage on a site with this many
     * versioned pages. It becomes the default in v4.
     */
    faster: true,
  },
  markdown: {
    hooks: {
      // A Markdown link to a file that doesn't exist, such as after a rename.
      onBrokenMarkdownLinks: 'throw',
    },
  },
  favicon: 'img/meta/favicon-96x96.png',
  headTags: [
    {
      // Copies the reader's saved framework onto `<html>` before the page paints, so
      // framework tabs and playgrounds can show it before the scripts load. The key
      // is `STORAGE_KEY` in `src/utils/frameworks.ts`, and the styles that read the
      // attribute are in `FrameworkSwitcher` and `FrameworkTabs`.
      tagName: 'script',
      attributes: {},
      innerHTML:
        "try{var f=localStorage.getItem('docusaurus.tab.framework');f&&document.documentElement.setAttribute('data-saved-framework',f)}catch(e){}",
    },
    {
      // On an archive host, sends a first load outside the archived version to the live site before
      // the page paints. Client-side navigation is handled by `src/client-modules/archive-host.ts`,
      // which matches the same hosts.
      tagName: 'script',
      attributes: {},
      innerHTML:
        "(function(){var m=location.hostname.match(/^ionic-docs-(v\\d+)(?:-test)?\\.vercel\\.app$/);if(!m)return;var p='/docs/'+m[1];if(location.pathname!==p&&location.pathname.indexOf(p+'/')!==0)location.replace('https://ionicframework.com'+location.pathname+location.search+location.hash)})()",
    },
  ],
  clientModules: [require.resolve('./src/client-modules/archive-host.ts')],
  customFields: {
    /**
     * An Ionic dev build, such as `9.1.0-dev.11796247574.1ecbe59d`, to document
     * changes before they are released. The current docs version, the one built
     * from `docs/`, uses it for its API tables, playground demos and StackBlitz
     * examples.
     *
     * Set it on a feature or major branch only. A pull request into `main`
     * fails while it is set.
     */
    ionicDevBuild: null,
  },
  presets: [
    [
      '@docusaurus/preset-classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      {
        // Will be passed to @docusaurus/plugin-content-docs (false to disable).
        docs: {
          routeBasePath: '/',
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: ({ versionDocsDirPath, docPath, locale }) => {
            if (locale != 'en') {
              return 'https://crowdin.com/project/ionic-docs';
            }
            let match;
            // The cli and native pages are generated from other repos, so they link to
            // their source there.
            if ((match = docPath.match(/cli\/commands\/(.*)\.mdx?$/)) != null) {
              return `https://github.com/ionic-team/ionic-cli/edit/develop/packages/@ionic/cli/src/commands/${match[1].replace(
                '-',
                '/'
              )}.ts`;
            }
            if ((match = docPath.match(/native\/(.*)\.mdx?$/)) != null) {
              return `https://github.com/ionic-team/capacitor-plugins/edit/main/${match[1]}/README.md`;
            }
            return `https://github.com/ionic-team/ionic-docs/edit/main/${versionDocsDirPath}/${docPath}`;
          },
          // Setting exclude replaces Docusaurus's defaults, so they are repeated
          // here. They keep files and folders starting with `_`, which other
          // pages import, from also being built as pages.
          exclude: [
            'README.md',
            '**/_*.{js,jsx,ts,tsx,md,mdx}',
            '**/_*/**',
            '**/*.test.{js,jsx,ts,tsx}',
            '**/__tests__/**',
          ],
          lastVersion: 'current',
          versions: {
            current: {
              label: 'v9',
            },
          },
        },
        // Will be passed to @docusaurus/plugin-sitemap.
        sitemap: {
          // Each version's root page gets a trailing slash, such as /docs/v8/, which
          // the host doesn't serve. List every URL without one.
          createSitemapItems: async ({ defaultCreateSitemapItems, ...params }) => {
            const items = await defaultCreateSitemapItems(params);
            return items.map((item) => ({ ...item, url: item.url.replace(/\/$/, '') }));
          },
        },
        // Will be passed to @docusaurus/plugin-google-tag-manager.
        // googleTagManager: {
        //   containerId: 'GTM-TKMGCBC',
        // },
        // Will be passed to @docusaurus/theme-classic.
        theme: {
          customCss: [
            require.resolve('./node_modules/modern-normalize/modern-normalize.css'),
            require.resolve('./node_modules/@ionic-internal/ionic-ds/dist/tokens/tokens.css'),
            require.resolve('./src/css/custom.scss'),
          ],
        },
      },
    ],
  ],
  /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
  themeConfig: {
    announcementBar: {
      id: 'announcement-bar',
      content:
        '<a href="https://www.outsystems.com/?utm_source=ionic&utm_medium=referral&utm_campaign=ionic-referral&utm_term=none&utm_content=other&utm_campaignteam=digital-mktg&utm_partner=none" target="_blank" rel="noopener"><span>An <strong>OutSystems</strong> Company →</span></a>',
      isCloseable: false,
    },
    // Docusaurus outputs it as `og:image` and `twitter:image`, and sets
    // `twitter:card` to `summary_large_image`.
    image: 'https://ionicframework.com/docs/img/meta/open-graph.png',
    metadata: [
      {
        name: 'twitter:domain',
        content: 'ionicframework.com',
      },
      {
        name: 'twitter:site',
        content: '@ionicframework',
      },
      {
        name: 'twitter:creator',
        content: 'ionicframework',
      },
      {
        name: 'fb:page_id',
        content: '1321836767955949',
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        property: 'og:site_name',
        content: 'Ionic Framework Docs',
      },
    ],
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      hideOnScroll: true,
      logo: {
        alt: 'Site Logo',
        src: `/logos/ionic-text-docs-dark.svg`,
        srcDark: `/logos/ionic-text-docs-light.svg`,
        href: '/',
        target: '_self',
        width: 139,
        height: 28,
      },
      items: [
        {
          type: 'doc',
          docId: 'index',
          label: 'Guide',
          position: 'left',
        },
        {
          type: 'doc',
          docId: 'components',
          label: 'Components',
          position: 'left',
        },
        {
          type: 'doc',
          docId: 'cli',
          label: 'CLI',
          position: 'left',
        },
        {
          type: 'doc',
          docId: 'native',
          label: 'Native',
          position: 'left',
        },
        {
          type: 'doc',
          docId: 'updating/9-0',
          label: 'Ionic v9.0.0 アップグレードガイド',
          position: 'left',
          className: 'cta',
        },
        {
          type: 'docsVersionDropdown',
          position: 'right',
          dropdownItemsAfter: [
            ...ArchivedVersionsDropdownItems.map(([versionName, versionUrl]) => ({
              label: versionName,
              /**
               * Use "to" instead of "href" so the
               * external URL icon does not show up.
               */
              to: versionUrl,
              /**
               * Just like the version docs in this project,
               * we want to archived versions to open in the
               * same tab.
               */
              target: '_self',
            })),
            { to: 'https://ionicframework.com/docs/v4/components', label: 'v4', target: '_blank' },
            { to: 'https://ionicframework.com/docs/v3/', label: 'v3', target: '_blank' },
          ],
          dropdownActiveClassDisabled: true,
        },
        {
          type: 'search',
          position: 'right',
        },
        {
          label: 'Community',
          position: 'right',
          items: [
            {
              href: 'https://ionic.io/community',
              label: 'Community Hub',
              target: '_blank',
              rel: null,
            },
            {
              href: 'https://forum.ionicframework.com/',
              label: 'Forum',
              target: '_blank',
              rel: null,
            },
            {
              href: 'https://www.meetup.com/topics/ionic-framework/',
              label: 'Meetups',
              target: '_blank',
              rel: null,
            },
            {
              href: 'https://ionic.io/blog',
              label: 'Blog',
              target: '_blank',
              rel: null,
            },
            {
              href: 'https://x.com/ionicframework',
              label: 'X',
              target: '_blank',
              rel: null,
            },
          ],
          className: 'navbar__link--community',
        },
        {
          label: 'Support',
          position: 'right',
          items: [
            {
              href: 'https://ionic.io/support',
              label: 'Help Center',
              target: '_blank',
              rel: null,
            },
            {
              href: 'https://ionic.zendesk.com/',
              label: 'Customer Support',
              target: '_blank',
              rel: null,
            },
            {
              href: 'https://ionic.io/advisory',
              label: 'Enterprise Advisory',
              target: '_blank',
              rel: null,
            },
          ],
          className: 'navbar__link--support',
        },
        {
          type: 'html',
          position: 'right',
          value: '<div class="separator" aria-hidden></div>',
        },
        {
          type: 'localeDropdown',
          position: 'right',
          dropdownItemsBefore: [],
          dropdownItemsAfter: [
            { href: 'https://ionicframework.com/docs', label: 'English', target: '_self', rel: null },
            {
              href: 'https://ionicframework.com/translate',
              label: 'Translate',
              target: '_blank',
              rel: null,
            },
          ],
          className: 'icon-link language navbar__item',
        },
        {
          href: 'https://x.com/ionicframework',
          position: 'right',
          className: 'icon-link icon-link-mask icon-link-x',
          'aria-label': 'X',
          target: '_blank',
        },
        {
          href: 'https://ionic.link/discord',
          position: 'right',
          className: 'icon-link icon-link-mask icon-link-discord',
          'aria-label': 'Discord',
          target: '_blank',
        },
        {
          href: 'https://github.com/ionic-team/ionic-framework',
          position: 'right',
          className: 'icon-link icon-link-mask icon-link-github',
          'aria-label': 'GitHub repository',
          target: '_blank',
        },
      ],
    },
    prism: {
      theme: { plain: {}, styles: [] },
      // Prism provides a [default list of languages](https://github.com/FormidableLabs/prism-react-renderer/blob/e1c83a468b05df7f452b3ad7e4ae5ab874574d4e/packages/generate-prism-languages/index.ts#L9-L26).
      // A list of [additional languages](https://prismjs.com/#supported-languages) that are supported can be found at their website.
      additionalLanguages: ['shell-session', 'http', 'diff', 'json', 'scss'],
    },
    algolia: {
      appId: 'O9QSL985BS',
      apiKey: 'ceb5366064b8fbf70959827cf9f69227',
      indexName: 'ionicframework',
      contextualSearch: true,
    },
  },
  plugins: [
    // Allows usage of Sass/SCSS in the CSS preprocessor.
    'docusaurus-plugin-sass',
    [
      'docusaurus-plugin-module-alias',
      {
        alias: {
          'styled-components': path.resolve(__dirname, './node_modules/styled-components'),
          react: path.resolve(__dirname, './node_modules/react'),
          'react-dom': path.resolve(__dirname, './node_modules/react-dom'),
          '@components': path.resolve(__dirname, './src/components'),
        },
      },
    ],
    function () {
      return {
        name: 'ionic-docs-ads',
        async loadContent() {
          const repoName = 'ionicframeworkcom';
          const endpoint = prismic.getRepositoryEndpoint(repoName);
          const client = prismic.createClient(endpoint, {
            fetch,
          });

          return await client.getByType('docs_ad');
        },
        async contentLoaded({ content, actions: { setGlobalData } }) {
          return setGlobalData({ prismicAds: content.results });
        },
      };
    },
    [
      path.resolve(__dirname, 'plugins', 'docusaurus-plugin-ionic-component-api'),
      {
        versions: VERSIONS_JSON,
      },
    ],
    path.resolve(__dirname, 'plugins', 'docusaurus-plugin-ionic-dev-build'),
    [
      'docusaurus-plugin-copy-page-button',
      {
        injectButton: false,
        // docusaurus-plugin-llms-txt writes the markdown twins instead, reusing
        // this package's converter after repairing the HTML it is given.
        // Turning both on would have the two race for the same files.
        generateMarkdownRoutes: false,
      },
    ],
    path.resolve(__dirname, 'plugins', 'docusaurus-plugin-llms-txt'),
  ],
};
