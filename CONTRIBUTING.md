# Contributing Guide

Thanks for your interest in contributing to Ionic's documentation! :tada: Check the guidelines below for suggestions and requirements before submitting your contribution.

<sub>
  <b>TABLE OF CONTENTS</b>
</sub>

- [開発ワークフロー](#development-workflow)
  - [変更のプレビュー](#previewing-changes)
  - [Checking Links](#checking-links)
  - [ドキュメントのリンティング](#linting-documentation)
  - [スペルチェック](#spell-check)
  - [Heading IDs](#heading-ids)
- [Windows での VS Code の使用](#using-vs-code-on-windows)
- [プロジェクト構造](#project-structure)
  - [ディレクトリ](#directories)
- [コンテンツ作成](#authoring-content)
  - [Admonitions](#admonitions)
  - [リンクと見出し](#links-and-headings)
  - [Playgrounds](#playgrounds)
  - [参照コンテンツ](#reference-content)
- [翻訳](#translation)
- [問題報告](#reporting-issues)
- [プルリクエストガイドライン](#pull-request-guidelines)
- [デプロイ](#deploying)
  - [バージョンのアーカイブ](#archiving-a-version)
- [ライセンス](#license)

---

## Development Workflow

### Previewing Changes

ローカルでドキュメントを表示するには、Node.js 24 以降を使い、依存関係をインストールして開発サーバーを起動します。

```sh
npm ci
npm start
```

#### GitHub Token

ドキュメントのビルドでは、Ionic Framework のリリースノートの取得に GitHub Personal Access Token を使います。ローカルではトークンがなくてもビルドできますが、リリースノートのページは空になります。Vercel のプレビューと本番のビルドにはトークンが必須です。

**ローカル開発:**

1. 次の条件で[fine-grained Personal Access Token](https://github.com/settings/personal-access-tokens/new)を作成する:

   - **Repository access**: Public repositories (read-only)
   - **Expiration**: 366 日（毎年更新）

2. トークンをシェルのプロファイルに追加します（`~/.zshrc`、`~/.bashrc`、など）：

   ```sh
   export GITHUB_TOKEN=github_pat_...
   ```

3. シェルをリロードするか、`source ~/.zshrc`（または同等のもの）を実行してください

**Vercel:**

1. 上記と同じ設定で、ただし以下の条件で[fine-grained Personal Access Token](https://github.com/settings/personal-access-tokens/new)を作成します:

   - **Owner**: ionic-team 組織（あなたの個人アカウントではありません）

2. トークンを Vercel プロジェクトの設定に追加してください:

   - Vercel でプロジェクトに移動する
   - **Settings → Environment Variables**に移動する
   - `GITHUB_TOKEN`をトークン値で追加する
   - Production と Preview の環境を選択する

3. トークンを有効にするためにプロジェクトを再デプロイする

トークンがない場合、Vercel のビルドは `GITHUB_TOKEN environment variable is required.` というエラーで失敗します。

### Checking Links

開発サーバーではリンク切れやアンカーの有無を検証しません。ビルド時に検証し、問題が見つかるとビルドが失敗します。リンクや見出しを追加・移動した場合は、push の前にサイトをビルドしてください。

```sh
npm run build:preview
```

Vercel のプレビューと同じく、英語版のサイトだけをビルドします。

### Linting Documentation

このリポジトリでは [ESLint](https://eslint.org/) を使って、HTML で直接書かれたリンクや見出し、位置がずれた JSDoc コメントなど、ビルドで検出できない問題をチェックします。また、[Prettier](https://prettier.io/) でドキュメント全体の書式を統一しています。次のコマンドで ESLint のエラーを確認し、書式を自動修正して、変更を push してください。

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

`docs/` 内の見出しには明示的な ID が必要です。見出しの名前を変えてもアンカーが変わらず、リンクが有効なままになります。

```mdx
## Basic Usage {/* #basic-usage */}
```

次のコマンドで新しい見出しに ID を追加し、変更を push してください。ID のない見出しがあると CI が失敗します。

```
npm run heading-ids
```

---

## Using VS Code on Windows

Prettier は LF 改行を前提としており、`npm run lint` がファイルを書き換えると CI が失敗します。Windows で開発する場合は次の手順に従ってください。

- Configure VS Code to read/save files using line breaks (LF) instead of carriage returns (CRLF). Set it globally by navigating to: Settings -> Text Editor -> Files -> Eol. Set to `\n`.
- Check that the Git setting `core.autocrlf` is set to `false`: run `git config -l | grep autocrlf`. Switch it to false using: `git config --global core.autocrlf false`.
- If you've already cloned the `ionic-docs` repo, the files may already be cached as LF. To undo this, you need to clean the cache files of the repository. Run the following (make sure you stage or commit your changes first): `git rm --cached -r .` then `git reset --hard`.

## Project Structure

Ionic's documentation is built using [Docusaurus](https://docusaurus.io/). The content is either written or generated as Markdown.

### Directories

- `_templates/` - `npm run playground:new` が使用するテンプレート
- `docs/` - 現行版のドキュメント本文
- `plugins/` - コンポーネントの API ページ生成などに使う、このリポジトリの Docusaurus プラグイン
- `scripts/` - build scripts used to generate markdown or json files
- `src/` - サイトのソースコード
  - `components/` - components used across the site
    - `global/` - components used globally
    - `page/` - components used on a single page or in a limited scope
  - `css/` - グローバルスタイル。詳細は [README](src/css/README.md) を参照してください
    - `theme/` - Docusaurus テーマがレンダリングするマークアップに適用するスタイルの上書き
  - `theme/` - swizzle した Docusaurus のテーマコンポーネント
- `static/`
  - `code/` - Playground で使用する StackBlitz のプロジェクトテンプレート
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

`/docs` は frontmatter の `slug: /` によって `docs/index.mdx` に対応します。旧版は `versioned_docs/` にあり、`/docs/v8/` のようにバージョンごとのパスで公開されます。

各ページの frontmatter には `description` が必要です。Docusaurus はこれを meta description、リンクプレビュー、llms.txt に使います。説明がないページは `npm run lint` で検出されます。名前が `_` で始まるファイルやフォルダーはページとして扱われないため、`developing/config/_global.mdx` のように他のページから import するだけのファイルにはこの接頭辞を使ってください。

frontmatter の `title` は、見出し、サイドバー、カード、リンクプレビューに表示されるページ名です。検索結果とブラウザーのタブだけに長いタイトルを表示するには、`<head><title>ion-button: Style Buttons with Custom CSS Properties</title></head>` のように `<head>` に記述します。説明文は frontmatter からのみ読み込まれるため、`<head>` に書いてもこの用途には使われません。

[`versions.json`](versions.json) にあるバージョンはメンテナンス対象です。変更が旧版にも該当する場合は、その `versioned_docs/version-<name>/` フォルダーにも同じ変更を加えてください。[`versionsArchived.json`](versionsArchived.json) にあるバージョンはデプロイ済みの状態で固定され、再ビルドされないため、フォルダーを更新しても公開サイトには反映されません。

Markdown のリンクは同じバージョン内で解決されます。`<Link to>` や `useBaseUrl` のような JSX のパスでは、旧版の場合に `<Link to="/v8/api/note">` のようにバージョンを先頭に付けてください。

文章を修正するには、[GitHub 上で Markdown ファイルを直接編集](https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files)できます。Pull Request には、足りなかった情報や不正確だった箇所を記載してください。

### Admonitions

注記のタイトルは角括弧で囲みます。古い `:::note My Title` 形式はビルドエラーにならず、そのままテキストとして表示されるため、CI でエラーにしています。

```mdx
:::note[My Title]

Content

:::
```

開始マーカーの直後、終了マーカー `:::` の直前と直後に空行を残してください。`npm run lint` は段落を1行にまとめるため、空行がないとマーカーが前後のテキストに連結され、注記が通常のテキストとして表示されます。

### Links and Headings

リンクと見出しにはできるだけ Markdown を使います。コンポーネントの prop や `src/` 内など、JSX が必要な場合は、HTML タグの代わりに次の Docusaurus コンポーネントを使ってください。

- `<a>` の代わりに `@docusaurus/Link` の [`<Link>`](https://docusaurus.io/docs/docusaurus-core#link) を使います。ベース URL とロケールを処理し、外部 URL は `rel="noopener noreferrer"` を付けて新しいタブで開きます。
- `<h2>` から `<h6>` までの見出しには、`@theme/Heading` の [`<Heading>`](https://docusaurus.io/docs/api/misc/@docusaurus/eslint-plugin/prefer-docusaurus-heading) を使います。

別のドキュメントには `[Accordion](./accordion.mdx)` や `[Config](../developing/config.mdx)` のように拡張子付きの相対ファイルパスでリンクします。Docusaurus は同じバージョンのページに解決し、ファイルがなければビルドが失敗します。エディターでもリンクからファイルを開けます。`href` のような JSX の prop はこの処理を経ないため、`/api/accordion`、v8 のページなら `/v8/api/accordion` のように、`/docs` と拡張子を省いた URL パスを使います。どちらの形式でも、常に現行版を開く `ionicframework.com/docs` の完全な URL は使わないでください。`npm run lint` はこの規則に従わないリンクを検出しますが、完全な URL を検出できるのは Markdown リンク内だけです。

ビルドが検証するのは Markdown またはこれらのコンポーネントを介したリンクとアンカーです。`<a href>` を直接書くと、存在しないページへのリンクもビルドを通過します。HTML の見出しに直接指定した `id` もリンク先には使えません。

サンプルコード内のマークアップはページ自体の一部ではないため対象外です。それ以外の場所に `<a>` や HTML の見出しを直接書くと CI が失敗します。push の前に次のコマンドで確認できます。

```
npm run lint
```

### Playgrounds

Playground はコンポーネントのページにある操作可能なサンプルです。iOS と Material Design の表示を切り替えられるデモ、JavaScript、Angular、React、Vue のコード、StackBlitz でサンプルを開くボタンが含まれます。

各 Playground は `static/usage/<version>/<component>/<example>/` 内のフォルダーにあり、次のファイルで構成されます。

- `demo.html` - 実際に動作するデモ。各フレームワークのコードと一緒に更新します
- `javascript.md`、`react.md`、`vue.md`、`angular/` - 各フレームワークで表示するコード
- `index.mdx` - これらのファイルを使って `Playground` コンポーネントを表示します

次のコマンドで Playground を生成し、その `index.mdx` をページに import してください。

```
npm run playground:new
```

```mdx
import Basic from '@site/static/usage/v9/button/basic/index.mdx';

<Basic />
```

ジェネレーターで入力する項目は [Playground テンプレートのドキュメント](_templates/README.md#new-playground-template) を、`Playground` のオプションは [README](src/components/global/Playground/README.md) を参照してください。

### Reference Content

The Markdown in `docs/` does not only contain manually written markdown files:

- `/docs/api/*` ページのプロパティ、イベント、メソッドなどの API 表は [Ionic Framework](https://github.com/ionic-team/ionic-framework) のソースコードから生成します
- `/docs/native/*` に一致するパスは [Capacitor plugins](https://github.com/ionic-team/capacitor-plugins) の README から生成します
- Paths matching `/docs/cli/commands/*` are built from the [Ionic CLI](https://github.com/ionic-team/ionic-cli) source code

`native/` と `cli/commands/` のページは `npm start` の実行時またはサイトのビルド時に生成され、コミット対象には含まれません。変更するには [capacitor-plugins](https://github.com/ionic-team/capacitor-plugins) のプラグインの README、または [ionic-cli](https://github.com/ionic-team/ionic-cli) のコマンドのソースを編集してください。

## Translation

The Ionic docs have been translated into Japanese and are in the process of being translated into Chinese, French, Portuguese, and Spanish. We've chosen these languages because we believe they have the greatest number of developers where English-only documentation would be a barrier.

We use Crowdin for our translation service. You can participate in the translation effort on the [Ionic Crowdin page](https://crowdin.com/project/ionic-docs).

_Please submit translation issues to the Crowdin page and not the Ionic Docs GitHub repo._

<!-- cspell:disable-next-line -->

日本語訳は [rdlabo](https://github.com/rdlabo) が率いる独立したチームが作成しています。翻訳の閲覧やコントリビューションは [ionic-jp の `ionic-docs` プロジェクトページ](https://github.com/ionic-jp/ionic-docs) から行えます。

## Reporting Issues

Before submitting an issue to the Ionic docs repo, please search [existing issues](https://github.com/ionic-team/ionic-docs/issues) to avoid duplicate reports.

If the issue you're reporting is a bug, please be sure it is an issue with the Ionic docs themselves and not the subject of the documentation. With your report, please provide:

- Steps to reproduce
- Expected behavior
- OS and browser versions
- 可能であれば、デモ用のリポジトリまたは StackBlitz

> [!NOTE]
> Some [reference content](#reference-content) is pulled from other Ionic repos. In that case, please submit your issue on the docs repo with a link to the repo where the content lives.

---

## Pull Request Guidelines

When submitting pull requests, please keep the scope of your change contained to a single feature or bug. When in doubt, err on the side of smaller pull requests. If your pull request is a new feature, we would recommend opening an issue first to come to an agreement about the feature before putting in significant time.

Pull Request のタイトルは `docs(button): add an icon-only example` のように [Conventional Commits](https://www.conventionalcommits.org/) の形式で書いてください。Squash merge するため、タイトルが `main` 上のコミットメッセージになります。

Pull Request ごとに Vercel のプレビューが作成されます。ビルド後のサイトで変更を確認してください。

---

## Deploying

The Ionic documentation's `main` branch is deployed automatically and separately from the [Ionic site](https://github.com/ionic-team/ionic-site) itself. The Ionic site then uses a proxy for paths under `/docs` to request the deployed documentation.

### Archiving a Version

アーカイブしたバージョンは固定した Vercel デプロイから配信します。`main` のデプロイのたびに再ビルドしないため、ビルド時間とメモリ使用量を抑えられます。そのデプロイにはサイト全体が保存され、ビルドに含まれたすべてのバージョンを配信します。設定には次の2ファイルを使います。

- [`versions.json`](./versions.json) - Docusaurus がデプロイのたびに再ビルドする旧版の一覧です。現行版は `docs/` からビルドされ、`docusaurus.config.js` の `versions.current` をラベルに使うため、この一覧には含まれません。
- [`versionsArchived.json`](./versionsArchived.json)：各アーカイブされたバージョンを、バージョンピッカーがリンクする固定されたデプロイ URL にマッピングします。

再ビルドの対象は現行版と1つ前のバージョンです。メジャーリリースごとに1つの版をアーカイブするため、手順には2つのバージョン番号が登場します。以下ではそれぞれを次のように表記します。

- `<archiving>` - 配信内容を固定し、`versions.json` から削除するバージョン。
- `<last-current>` - 現行版から旧版になり、`versions.json` に移ったバージョン。アーカイブの対象ではありませんが、手順1で考慮します。

たとえば `v9` が現行版になるとき、`v8` は `<last-current>`、`v7` は `<archiving>` に該当します。

アーカイブ先の URL は `<archiving>` を含むビルドを指す必要があります。先にビルドしてから `versionsArchived.json` に移します。

1. **`vercel.json` のリダイレクトを確認します。** 固定したデプロイにはビルド時点の `vercel.json` が組み込まれ、そのビルドの全バージョンに適用されます。`:version(...)` グループに含まれないバージョンのリダイレクトは、そのホスト上では後から直せません。特に `<last-current>` は `versions.json` に移ったばかりで漏れやすいため、各グループに含まれることを確認してください。`angular`、`react`、`vue`、`javascript` にはどのバージョンにも index ページがないため、それぞれのランディングページにグループが必要です。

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

   グループにはバージョンを追加していきます。既存の項目はアーカイブ後も残してください。`javascript` グループの対象は `javascript/` セクションがあるバージョンだけです。

以降の手順は `<archiving>` が対象です。

2. **`<archiving>` をビルドします。** `versions.json` に含まれることを確認します。すでにアーカイブ済みのバージョンを更新する場合は、`versionsArchived.json` から `versions.json` に戻し、手順10の生成スクリプトにも追加し直します。コミットして push し、Vercel のデプロイを待ちます。
3. **デプロイを本番に昇格します。** Vercel ダッシュボードで対象のデプロイを開き、クリーンアップの対象から外すため **Promote to Production** を選びます。ビルドがキャンセルされることがあるため、完了するまで次の push を待ってください。
4. **URL をコピーします。** ブランチや本番のエイリアスではなく、そのデプロイ固有の `ionic-docs-<hash>-ionic1.vercel.app` URL を使います。
5. **アーカイブします。** `<archiving>` を `versions.json` から削除し、`/docs/<archiving>` を付けた URL とともに `versionsArchived.json` に追加します。末尾にスラッシュを付けると一瞬 404 が表示されるため、省いてください。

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
     "<archiving>": "https://ionic-docs-<hash>-ionic1.vercel.app/docs/<archiving>",
     "v6": "https://ionic-docs-lq0if04rc-ionic1.vercel.app/docs/v6",
     "v5": "https://ionic-docs-5utg8ms4c-ionic1.vercel.app/docs/v5"
   }
   ```

6. **`.prettierignore` を更新します。** Prettier が生成ファイルを整形しないよう、アーカイブしたバージョンのフォルダーを既存のアーカイブ用グループに追加します。

   ```
   static/usage/<archiving>
   versioned_docs/version-<archiving>
   ```

7. **`cspell.json` を更新します。** スペルチェッカーが生成ファイルをスキップするよう、アーカイブしたバージョンを `ignorePaths` 配列に追加します。

   ```diff
   "ignorePaths": [
     ...
     "versioned_docs/version-v5",
     "versioned_docs/version-v6",
   + "versioned_docs/version-<archiving>"
   ]
   ```

8. **`renovate.json` を更新します。** アーカイブ済みサンプルの依存関係について Renovate が PR を作らないよう、そのバージョンの StackBlitz サンプルを `ignorePaths` に追加します。

   ```diff
   "ignorePaths": [
     "static/code/stackblitz/v6/**",
   + "static/code/stackblitz/<archiving>/**"
   ]
   ```

   一致する対象がなくなるため、そのバージョンの `@ionic/` の `allowedVersions` ルールを `packageRules` から削除します。

9. **Playground ジェネレーターを更新します。** `npm run playground:new` がビルド対象外のバージョンを提示しないよう、[`_templates/playground/new/index.js`](./_templates/playground/new/index.js) の選択肢から `<archiving>` を削除します。選択肢は数字だけで、`v` は付けません。

   ```diff
   -              choices: ['<archiving>', '8', '9'],
   +              choices: ['8', '9'],
   ```

10. **生成スクリプトを更新します。** 固定デプロイから配信する版のコンテンツを毎回生成しないよう、[`scripts/native.mjs`](./scripts/native.mjs) と [`scripts/cli.mjs`](./scripts/cli.mjs) の書き込み先から `<archiving>` を削除します。残る対象は `docs/`（現行版）と `versions.json` に残っている1つの旧版です。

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

11. **PR を作成します。** マージされると、バージョン選択メニューはアーカイブを指し、`main` での `<archiving>` のビルドが終了します。

アーカイブ後も手書きの `versioned_docs/` と `versioned_sidebars/` は残るため、`versions.json` に戻せば再ビルドできます。`native/` と `cli/commands/` のページは生成され、コミットされていないので、手順10の書き込み先にもその版を戻してください。戻さずにビルドすると、これらのセクションは空になります。

> [!NOTE]
> Ionic v3 と v4 は別のビルドツールを使用しており、ここでは管理されていません。

---

## License

This repo is licensed and managed separately from Ionic itself.

By contributing to this repo, you agree to have your contributions licensed under the Apache 2.0 license. See [LICENSE](LICENSE) for the full license text.
