# Contributing Guide

Thanks for your interest in contributing to Ionic's documentation! :tada: Check the guidelines below for suggestions and requirements before submitting your contribution.

<sub>
  <b>TABLE OF CONTENTS</b>
</sub>

- [Development Workflow](#development-workflow)
  - [Previewing Changes](#previewing-changes)
  - [Checking Links](#checking-links)
  - [Linting Documentation](#linting-documentation)
  - [Spell Check](#spell-check)
  - [Heading IDs](#heading-ids)
- [Using VS Code on Windows](#using-vs-code-on-windows)
- [Project Structure](#project-structure)
  - [Directories](#directories)
- [Authoring Content](#authoring-content)
  - [Admonitions](#admonitions)
  - [Links and Headings](#links-and-headings)
  - [Framework Tabs](#framework-tabs)
  - [Playgrounds](#playgrounds)
  - [Reference Content](#reference-content)
  - [Unreleased Changes](#unreleased-changes)
- [Translation](#translation)
- [Reporting Issues](#reporting-issues)
- [Pull Request Guidelines](#pull-request-guidelines)
- [Deploying](#deploying)
  - [Archiving a Version](#archiving-a-version)
- [License](#license)

---

## Development Workflow

### Previewing Changes

In order to run the documentation locally, use Node.js 24 or later, install the dependencies and run the development server:

```sh
npm ci
npm start
```

#### GitHub Token

The documentation build requires a GitHub Personal Access Token to fetch Ionic Framework release notes. The build still works locally without it, with an empty release notes page, but Vercel preview and production builds fail without it.

**Local Development:**

1. Create a [fine-grained Personal Access Token](https://github.com/settings/personal-access-tokens/new) with:

   - **Repository access**: Public repositories (read-only)
   - **Expiration**: 366 days (update annually)

2. Add the token to your shell profile (`~/.zshrc`, `~/.bashrc`, etc.):

   ```sh
   export GITHUB_TOKEN=github_pat_...
   ```

3. Reload your shell or run `source ~/.zshrc` (or equivalent)

**Vercel:**

1. Create a [fine-grained Personal Access Token](https://github.com/settings/personal-access-tokens/new) with the same settings as above, but with:

   - **Owner**: ionic-team organization (not your personal account)

2. Add the token to Vercel project settings:

   - Go to your project on Vercel
   - Navigate to **Settings → Environment Variables**
   - Add `GITHUB_TOKEN` with the token value
   - Select Production and Preview environments

3. Redeploy the project for the token to take effect

If the token is missing, Vercel builds fail with `GITHUB_TOKEN environment variable is required.`

### Checking Links

The development server does not check for broken links or anchors. Only a build does, and it fails on any it finds. Build the site before pushing a change that adds or moves links or headings:

```sh
npm run build:preview
```

This builds the English site only, the same build as a Vercel preview.

### Browser Tests

[Playwright](https://playwright.dev/) tests in `e2e/` check the playgrounds and framework tabs in a browser. They run against the built site, so build it first:

```sh
npm run build:preview
npx playwright install chromium
npm run test:e2e
```

A failed run opens the HTML report. Run `npx playwright show-report` to open it after any run.

### Linting Documentation

This repository uses [ESLint](https://eslint.org/) to catch markup the build cannot check, such as raw links and headings and misaligned JSDoc comments, and [Prettier](https://prettier.io/), an opinionated code formatter, to keep consistent formatting throughout the documentation. Run the following command to report ESLint errors and automatically fix all formatting, and then push any changes:

```
npm run lint
```

### Spell Check

This repository uses [cspell](https://cspell.org/), a spell checker for code, to automatically flag any spelling errors. Run the following command to see any spelling errors:

```
npm run spellcheck
```

> [!NOTE]
> Any spelling errors will need to be fixed manually. There are various ways to ignore words or sections that were flagged erroneously. These are listed below.

#### Ignoring words

**To ignore:**

- A **specific word**, add it to the following file: `cspell-wordlist.txt`
  - For example, `Ionicons` is flagged as an unknown word. Since this is the name of our software, it has been added to this file to be ignored.
- A **directory** or anything matching a **regular expression**, update the following file: `cspell.json`
  - For example, we don't want to flag anything inside of code ticks (<code>`</code>) or code blocks (<code>```</code>), so there are regular expressions added to ignore anything inside of these.
- An **entire line**, add the following comment above it:
  ```mdx
  {/* cspell:disable-next-line */}
  ```
- **Multiple lines**, add comments above and below the lines to be ignored:

  ```mdx
  {/* cspell:disable */}

  <p>Everything inside of these comments will be ignored by the spell checker. Proofread your own words carefully.</p>

  {/* cspell:enable */}
  ```

> [!IMPORTANT]
> You need to have line breaks between the `cspell` comments and any HTML elements,
> otherwise the build will error with `Module build failed`.

#### Tips

Before adding a word or section to be ignored, see if there is a way to make it pass the spell check. Technical terms that are part of an API may need to be wrapped in code formatting. For example, the word `keydown` is flagged as an unknown word by the spell checker, but this is a [Web API event](https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event). We can wrap any mentions of `keydown` in two backticks (<code>\`keydown\`</code>) in order to avoid it being flagged by the spell checker.

Comments disabling the next line or entire sections of documentation are useful for making the spell checker ignore people's names.

In general, we should try to avoid ignoring words unless they are technical terms that are used throughout the documentation and wouldn't necessarily make sense formatted as code.

### Heading IDs

Every heading in `docs/` needs an explicit ID, so that renaming the heading doesn't change its anchor and break links to it:

```mdx
## Basic Usage {/* #basic-usage */}
```

Run the following command to add IDs to any new headings, and then push the changes. CI fails if a heading is missing one.

```
npm run heading-ids
```

---

## Using VS Code on Windows

Prettier expects LF line endings, and CI fails if `npm run lint` changes any file. To contribute on Windows, do the following:

- Configure VS Code to read/save files using line breaks (LF) instead of carriage returns (CRLF). Set it globally by navigating to: Settings -> Text Editor -> Files -> Eol. Set to `\n`.
- Check that the Git setting `core.autocrlf` is set to `false`: run `git config -l | grep autocrlf`. Switch it to false using: `git config --global core.autocrlf false`.
- If you've already cloned the `ionic-docs` repo, the files may already be cached as LF. To undo this, you need to clean the cache files of the repository. Run the following (make sure you stage or commit your changes first): `git rm --cached -r .` then `git reset --hard`.

## Project Structure

Ionic's documentation is built using [Docusaurus](https://docusaurus.io/). The content is either written or generated as Markdown.

### Directories

- `_templates/` - templates used by `npm run playground:new`
- `docs/` - content of the current version of the docs
- `plugins/` - local Docusaurus plugins, such as the one that generates the component API pages
- `scripts/` - build scripts used to generate markdown or json files
- `src/` - source code of the site
  - `components/` - components used across the site
    - `global/` - components used globally
    - `page/` - components used on a single page or in a limited scope
  - `css/` - global styles, refer to its [README](src/css/README.md)
    - `theme/` - overrides for the markup Docusaurus's theme renders
  - `theme/` - Docusaurus theme components that have been swizzled
- `static/`
  - `code/` - StackBlitz project templates used by the playgrounds
  - `demos/` - self-contained demos, optionally presented by pages via `demoUrl` YAML frontmatter
  - `usage/` - playgrounds that can be created by running `npm run playground:new` [(docs)](_templates/README.md#new-playground-template)
- `versioned_docs/` - versions of the docs created by the docusaurus versioning command
- `versioned_sidebars/` - versions of the docs sidebars created by the docusaurus versioning command

## Authoring Content

The content of the Ionic docs is written as [Markdown](https://commonmark.org/) in `docs/`. Each Markdown file corresponds to a route unless explicitly changed in the frontmatter.

```
/docs                   =>  docs/index.mdx
/docs/intro/cli         =>  docs/intro/cli.mdx
/docs/theming/basics    =>  docs/theming/basics.mdx
/docs/v8/intro/cli      =>  versioned_docs/version-v8/intro/cli.mdx
```

`/docs` maps to `docs/index.mdx` through `slug: /` in its frontmatter. Older versions live in `versioned_docs/` and are served under their version, such as `/docs/v8/`.

Every page needs a `description` in its frontmatter. Docusaurus uses it for the meta description, link previews, and llms.txt, and `npm run lint` flags a page without one. Files and folders whose names start with `_` are not pages, so use that prefix for a file that other pages only import, such as `developing/config/_global.mdx`.

The frontmatter `title` names the page everywhere: its heading, the sidebar, cards, and link previews. To show a longer title only in search results and the browser tab, put it in `<head>`, such as `<head><title>ion-button: Style Buttons with Custom CSS Properties</title></head>`. A description in `<head>` has no such use, since Docusaurus only reads it from the frontmatter.

Versions listed in [`versions.json`](versions.json) are actively maintained. If your change also applies to one of them, make the same change in its `versioned_docs/version-<name>/` folder. Versions listed in [`versionsArchived.json`](versionsArchived.json) are frozen deployments that are no longer built, so changes to their folders never reach the site.

Markdown links resolve within their own version, but JSX paths such as `<Link to>` and `useBaseUrl` do not. In an older version, prefix them with the version, such as `<Link to="/v8/api/note">`.

You can make copy edits to the site by [editing the Markdown files directly on GitHub](https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files). In your pull request, please explain what was missing from or inaccurate about the content.

### Admonitions

Give an admonition a title with square brackets. The older `:::note My Title` form renders as plain text with no build error, so CI fails on it:

```mdx
:::note[My Title]

Content

:::
```

Keep the blank lines after the opening marker, before the closing `:::`, and after it. `npm run lint` puts each paragraph on one line, so without them it merges the markers into the surrounding text and the admonition renders as plain text.

### Links and Headings

Use Markdown for links and headings whenever possible. When you need JSX, such as inside a component prop or in `src/`, use the Docusaurus components instead of raw HTML:

- [`<Link>`](https://docusaurus.io/docs/docusaurus-core#link) from `@docusaurus/Link` instead of `<a>`. It handles the base URL and locale, and opens external URLs in a new tab with `rel="noopener noreferrer"`.
- [`<Heading>`](https://docusaurus.io/docs/api/misc/@docusaurus/eslint-plugin/prefer-docusaurus-heading) from `@theme/Heading` instead of `<h2>` to `<h6>`.

Link to another doc by its relative file path, with the extension, such as `[Accordion](./accordion.mdx)` or `[Config](../developing/config.mdx)`. Docusaurus resolves it to the page in the same version, the build fails if the file doesn't exist, and editors can follow it to the file. A JSX prop such as `href` skips that step, so use the URL path without `/docs` or an extension instead: `/api/accordion`, or `/v8/api/accordion` on a v8 page. In either form, don't link to a doc by its full `ionicframework.com/docs` URL, which always opens the current version. `npm run lint` flags a link that doesn't follow this, though it only catches a full URL in a Markdown link.

The build only checks links and anchors that go through Markdown or these components. A raw `<a href>` to a page that doesn't exist builds without errors, and a raw heading's `id` can't be used as a link target.

Markup inside code samples is exempt, since it's example code rather than part of the page. CI fails on a raw `<a>` or heading anywhere else. To check before pushing, run:

```
npm run lint
```

### Framework Tabs

To show a sample once per framework, use `<FrameworkTabs>`. Give each `<TabItem>` only its `value`, such as `angular`, `react`, or `vue`:

```mdx
import FrameworkTabs from '@site/src/components/global/FrameworkTabs';
import TabItem from '@theme/TabItem';

<FrameworkTabs>
  <TabItem value="angular">…</TabItem>
  <TabItem value="react">…</TabItem>
</FrameworkTabs>
```

The labels come from `src/utils/frameworks.ts`, and the tabs are sorted alphabetically by label. Picking a framework selects it in every framework tab and playground on the site. A tab outside that list, such as Stencil, needs its own `label`. `npm run lint` fails on a `<Tabs groupId="framework">`.

### Playgrounds

A playground is the interactive example on a component page. It shows a live demo that switches between iOS and Material Design modes, the code for JavaScript, Angular, React and Vue, and a button to open the example in StackBlitz.

Each playground is a folder in `static/usage/<version>/<component>/<example>/`:

- `demo.html`: the live demo, so update it along with the framework code
- `javascript.md`, `react.md`, `vue.md` and `angular/`: the code shown for each framework
- `index.mdx`: renders the `Playground` component with those files

Run the following command to generate a playground, and then import its `index.mdx` into the page:

```
npm run playground:new
```

```mdx
import Basic from '@site/static/usage/v9/button/basic/index.mdx';

<Basic />
```

For the generator's prompts, refer to the [playground template docs](_templates/README.md#new-playground-template). For the `Playground` options, refer to its [README](src/components/global/Playground/README.md).

### Reference Content

The Markdown in `docs/` does not only contain manually written markdown files:

- The properties, events, methods, and other API tables on `/docs/api/*` pages are built from the [Ionic Framework](https://github.com/ionic-team/ionic-framework) source code
- Paths matching `/docs/native/*` are built from the [Capacitor plugins](https://github.com/ionic-team/capacitor-plugins) READMEs
- Paths matching `/docs/cli/commands/*` are built from the [Ionic CLI](https://github.com/ionic-team/ionic-cli) source code

The `native/` and `cli/commands/` pages are generated when you run `npm start` or build the site, and they are not committed. To change them, edit the plugin's README in [capacitor-plugins](https://github.com/ionic-team/capacitor-plugins) or the command's source in [ionic-cli](https://github.com/ionic-team/ionic-cli).

### Unreleased Changes

Docs for a release that is not out yet go on its feature or major branch, such as `feature-9.1` or `major-10.0`. To show the changes before they ship, set `customFields.ionicDevBuild` in `docusaurus.config.js` to a published Ionic dev build:

```js
customFields: {
  ionicDevBuild: '9.1.0-dev.11796247574.1ecbe59d',
},
```

The current docs version, the one built from `docs/`, then uses the dev build, whatever its version number:

- The API tables come from it.
- StackBlitz examples install it.
- Playground demos load it in a build, including the pull request preview. `npm start` serves the demos straight from `static/`, so they keep the release.

Update the value when a newer dev build is published, and set it back to `null` before the branch merges into `main`. A pull request into `main` fails while it is set.

## Translation

The Ionic docs have been translated into Japanese and are in the process of being translated into Chinese, French, Portuguese, and Spanish. We've chosen these languages because we believe they have the greatest number of developers where English-only documentation would be a barrier.

We use Crowdin for our translation service. You can participate in the translation effort on the [Ionic Crowdin page](https://crowdin.com/project/ionic-docs).

_Please submit translation issues to the Crowdin page and not the Ionic Docs GitHub repo._

<!-- cspell:disable-next-line -->

The Japanese translation of the docs were built by an independent team, led by [rdlabo](https://github.com/rdlabo) and can be found and contributed to on the [ionic-jp group's `ionic-docs` project page](https://github.com/ionic-jp/ionic-docs).

## Reporting Issues

Before submitting an issue to the Ionic docs repo, please search [existing issues](https://github.com/ionic-team/ionic-docs/issues) to avoid duplicate reports.

If the issue you're reporting is a bug, please be sure it is an issue with the Ionic docs themselves and not the subject of the documentation. With your report, please provide:

- Steps to reproduce
- Expected behavior
- OS and browser versions
- If possible, a demo repo or StackBlitz

> [!NOTE]
> Some [reference content](#reference-content) is pulled from other Ionic repos. In that case, please submit your issue on the docs repo with a link to the repo where the content lives.

---

## Pull Request Guidelines

When submitting pull requests, please keep the scope of your change contained to a single feature or bug. When in doubt, err on the side of smaller pull requests. If your pull request is a new feature, we would recommend opening an issue first to come to an agreement about the feature before putting in significant time.

Title your pull request in the [Conventional Commits](https://www.conventionalcommits.org/) format, such as `docs(button): add an icon-only example`. Pull requests are squash merged, so the title becomes the commit message on `main`.

Each pull request gets a Vercel preview deployment. Use it to check your change on the built site.

---

## Deploying

The Ionic documentation's `main` branch is deployed automatically and separately from the [Ionic site](https://github.com/ionic-team/ionic-site) itself. The Ionic site then uses a proxy for paths under `/docs` to request the deployed documentation.

### Archiving a Version

Archived versions are served from a frozen Vercel deployment instead of being rebuilt on every `main` deploy, which keeps build times and memory usage low. That deployment is a full snapshot of the site, so it serves every version that was in the build. Two files control this:

- [`versions.json`](./versions.json): lists the older versions Docusaurus rebuilds on every deploy. It does not include the current version, which is built from `docs/` and takes its label from `versions.current` in `docusaurus.config.js`.
- [`versionsArchived.json`](./versionsArchived.json): maps each archived version to the frozen deployment URL the version picker links to.

On an archive's host, any page outside the archived version opens on the live site instead of the snapshot. A head script in [`docusaurus.config.js`](./docusaurus.config.js) redirects a first load and [`archive-host.ts`](./src/client-modules/archive-host.ts) redirects client-side navigation. Both match the archive hosts with the same pattern, so change them together. An archive built before these existed does not redirect until it is rebuilt.

The docs keep the current version plus one older version rebuildable, so each major release archives one version and involves two different version numbers. The steps below refer to them as:

- `<archiving>`: the version being frozen and removed from `versions.json`.
- `<last-current>`: the version that just stopped being current and moved into `versions.json`. It is not being archived, but step 1 has to account for it.

For example, when `v9` becomes current: `v8` is `<last-current>` and `v7` is `<archiving>`.

The archived URL has to point at a build that _included_ `<archiving>`, so you build it first, then move it to `versionsArchived.json`:

1. **Check the `vercel.json` redirects.** The frozen deployment bakes in whatever `vercel.json` looked like at build time, and it serves every version in that build. Any landing page group missing a version therefore stays broken on that host for good. Make sure the landing page groups already list `<last-current>`, which is the one most likely to be missing since it only just moved into `versions.json`. The `angular`, `react`, `vue` and `javascript` landing pages each need a group, as no version ships an index page for them:

   ```json
   {
     "source": "/docs/:version(v6|v7|<last-current>)/angular",
     "destination": "/docs/:version/angular/overview"
   },
   {
     "source": "/docs/:version(<last-current>)/javascript",
     "destination": "/docs/:version/javascript/overview"
   }
   ```

   The groups accumulate, so existing entries stay in place whether or not that version is archived and you are only ever adding to them. The `javascript` group only covers versions that have a `javascript/` section.

   Leave the archived version groups from step 6 alone here. They only ever get `<archiving>`, since adding `<last-current>` would send the live version to an archive that does not exist yet.

Everything from here on refers to `<archiving>`:

2. **Build `<archiving>`.** Make sure it is in `versions.json`. If you are refreshing an already-archived version, move it out of `versionsArchived.json` and back into `versions.json`, add it back to the generation scripts in step 11, and remove it from the redirect groups in step 6, or the archive redirects to itself. Commit, push and let Vercel deploy.
3. **Alias the deployment.** Vercel's retention policy deletes old deployments, and promoting one to production does not protect it, since the next `main` deploy takes the production alias away. A preview deployment with its own alias is kept. Wait for the build to finish before pushing again, or it may get canceled. Then copy the deployment's unique `ionic-docs-<hash>-ionic1.vercel.app` URL from the Vercel dashboard.

   When refreshing an archive, alias the new deployment to the test host first:

   ```shell
   npx vercel alias set ionic-docs-<hash>-ionic1.vercel.app ionic-docs-<archiving>-test.vercel.app --scope ionic
   ```

   Open `https://ionic-docs-<archiving>-test.vercel.app/docs/<archiving>` and check that the version dropdown's current version opens `ionicframework.com`. Then move the real alias:

   ```shell
   npx vercel alias set ionic-docs-<hash>-ionic1.vercel.app ionic-docs-<archiving>.vercel.app --scope ionic
   ```

4. **Use the alias as its URL.** Link to `https://ionic-docs-<archiving>.vercel.app`, never the deployment URL, so a rebuild only has to move the alias.
5. **Archive it.** Remove `<archiving>` from `versions.json`, then add it to `versionsArchived.json` with `/docs/<archiving>` appended and no trailing slash (a trailing slash causes a brief 404 flash):

   _`versions.json`_

   ```diff
    [
   -  "v8",
   -  "<archiving>"
   +  "v8"
    ]
   ```

   _`versionsArchived.json`_

   ```json
   {
     "<archiving>": "https://ionic-docs-<archiving>.vercel.app/docs/<archiving>",
     "v7": "https://ionic-docs-v7.vercel.app/docs/v7",
     "v6": "https://ionic-docs-v6.vercel.app/docs/v6",
     "v5": "https://ionic-docs-v5.vercel.app/docs/v5"
   }
   ```

6. **Redirect old links to the archive.** In `vercel.json`, add `<archiving>` to the archived version groups, so old `ionicframework.com/docs/<archiving>` links open the same page on the archive instead of a 404. The first group covers the version root with or without a trailing slash, since the archive serves it only without one. The `ja` groups send old Japanese links to the English page, since archives are built in English only:

   ```json
   {
     "source": "/docs/:version(v5|v6|v7|<archiving>){/}?",
     "destination": "https://ionic-docs-:version.vercel.app/docs/:version",
     "permanent": false
   },
   {
     "source": "/docs/:version(v5|v6|v7|<archiving>)/:path+",
     "destination": "https://ionic-docs-:version.vercel.app/docs/:version/:path+",
     "permanent": false
   },
   {
     "source": "/docs/ja/:version(v5|v6|v7|<archiving>){/}?",
     "destination": "https://ionic-docs-:version.vercel.app/docs/:version",
     "permanent": false
   },
   {
     "source": "/docs/ja/:version(v5|v6|v7|<archiving>)/:path+",
     "destination": "https://ionic-docs-:version.vercel.app/docs/:version/:path+",
     "permanent": false
   }
   ```

   Keep them temporary, since browsers cache a permanent redirect and the archive may move.

7. **Update `.prettierignore`.** Add the archived version folders to the archived versions group to keep Prettier from formatting generated files:

   ```
   static/usage/<archiving>
   versioned_docs/version-<archiving>
   ```

8. **Update `cspell.json`.** Add the archived version to the `ignorePaths` array so the spell checker skips generated files:

   ```diff
   "ignorePaths": [
     ...
     "versioned_docs/version-v5",
     "versioned_docs/version-v6",
   + "versioned_docs/version-<archiving>"
   ]
   ```

9. **Update `renovate.json`.** Add the archived version's StackBlitz examples to `ignorePaths` so Renovate stops opening dependency PRs against frozen examples:

   ```diff
   "ignorePaths": [
     "static/code/stackblitz/v6/**",
   + "static/code/stackblitz/<archiving>/**"
   ]
   ```

   Then remove that version's `@ionic/` `allowedVersions` rule from `packageRules`, since it no longer has anything to match.

10. **Update the playground generator.** Remove `<archiving>` from the version choices in [`_templates/playground/new/index.js`](./_templates/playground/new/index.js) so `npm run playground:new` stops offering a version that is no longer built. The choices are bare numbers, without the `v`:

    ```diff
    -              choices: ['<archiving>', '8', '9'],
    +              choices: ['8', '9'],
    ```

11. **Update the generation scripts.** Remove `<archiving>` from the write lists in [`scripts/native.mjs`](./scripts/native.mjs) and [`scripts/cli.mjs`](./scripts/cli.mjs), so every build stops regenerating content for a version served from a frozen deployment. The remaining targets are `docs/` (the current version) and the one older version still in `versions.json`.

    _`scripts/native.mjs`_

    ```diff
     writeFileSync(`docs/native/${fileName}`, apiContent);
    -  writeFileSync(`versioned_docs/version-<archiving>/native/${fileName}`, apiContent);
     writeFileSync(`versioned_docs/version-v8/native/${fileName}`, apiContent);
    ```

    _`scripts/cli.mjs`_

    ```diff
     writeFileSync(`docs/${path}`, data);
    -  writeFileSync(`versioned_docs/version-<archiving>/${path}`, data);
     writeFileSync(`versioned_docs/version-v8/${path}`, data);
    ```

12. **Open a PR.** Once merged, the version picker links to the archive and `main` stops building `<archiving>`.

Removed versions keep their authored `versioned_docs/` and `versioned_sidebars/` content, so they can be rebuilt anytime by adding them back to `versions.json`. Their `native/` and `cli/commands/` pages are generated rather than committed, so a rebuild also needs the version back in the write lists from step 11. Without it those sections build empty.

> [!NOTE]
> Ionic v3 and v4 use other build tools and are not managed here.

---

## License

This repo is licensed and managed separately from Ionic itself.

By contributing to this repo, you agree to have your contributions licensed under the Apache 2.0 license. See [LICENSE](LICENSE) for the full license text.
