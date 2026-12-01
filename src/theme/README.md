# テーマフォルダー

このフォルダーは、ベースの Docusaurus テーマを上書きするために使用されます。ここには[スウィズルされたコンポーネント](https://docusaurus.io/docs/swizzling)が格納されます。将来のバージョンでの変更を可能にするため、コンポーネントは絶対に必要な場合を除きスウィズルしてはいけません。もし`@theme-original`エイリアスを使用してコンポーネントを浅くスウィズルできる場合は、十分に検討するべきです。

ラップされたコンポーネントは`@theme-original`からインポートされ、当社自身のコードであるため、リポジトリの Prettier 設定に従います。エジェクトされたコンポーネントは上流の完全なコピーであるため、それぞれが`.prettierignore`にパスで一覧されており、上流のフォーマットを維持することでコピーを`@docusaurus/theme-classic`と比較できるようにしています。コンポーネントをエジェクトする際にそのエントリーを追加してください。CI ではチェックされないため、エントリーがない場合、Prettier によってコピーが再フォーマットされ、上流との差異が誰にも気づかれずに失われます。

バージョン更新時に変更を追えるよう、コードを変更した箇所にはコメントを付けてください。

- オリジナルテーマ: [`@docusaurus/theme-classic`](https://docusaurus.io/docs/api/themes/@docusaurus/theme-classic)
- [オリジナルテーマのソース](https://github.com/facebook/docusaurus/tree/v3.10.2/packages/docusaurus-theme-classic/src/theme)

## スタイル

コンポーネントのスタイルを置く場所は、マークアップをレンダリングする側によって決まります。

- **Eject した場合:** マークアップをこのリポジトリで管理するため、スタイルも同じ場所に置きます。`docusaurus swizzle --eject` が作成する上流の `styles.module.css` をコピーし、上流のルールを保ったまま、独自のルールを `/* CUSTOM CODE */` と `/* CUSTOM CODE END */` の間に追加します。
- **Wrap した場合:** ラッパー自身のマークアップには、その `styles.module.css` でスタイルを指定します。ラッパー内だけで上流のマークアップに適用するルールも、`:global()` を使ってラッパーのクラス内に限定すれば、同じファイルに置けます。上流がそのマークアップをレンダリングするすべての場所に適用するルールは [src/css/theme](/src/css/theme) に置きます。
- **Swizzle していない場合:** 上書きするルールは [src/css/theme](/src/css/theme) に置きます。

すでに `src/css/theme` にファイルがあるコンポーネントを Wrap する場合、そのファイルは元の場所に残します。Eject する場合は、ルールをコピー先の `styles.module.css` に移し、元のファイルと `custom.scss` の対応する `@use` を削除します。
