# テーマフォルダー

このフォルダーでは、Docusaurus のベーステーマを上書きします。ここには [swizzle したコンポーネント](https://docusaurus.io/docs/swizzling)を置きます。将来のバージョンでの変更を取り込めるよう、swizzle はどうしても必要な場合に限ってください。`@theme-original` エイリアスを使って変更範囲を限定できる場合は、その方法を優先して検討してください。

wrap したコンポーネントは `@theme-original` から元のコンポーネントをインポートします。wrap するコードはこのリポジトリで管理するため、リポジトリの Prettier 設定に従います。eject したコンポーネントは upstream の完全なコピーです。`@docusaurus/theme-classic` と比較できるよう、eject するときに各ファイルのパスを `.prettierignore` に追加して upstream の書式を保ちます。CI は登録漏れを検出しないため、追加を忘れると Prettier がコピーを整形し、意図した変更と書式の差を見分けられなくなります。

バージョン更新時に変更を追えるよう、コードを変更した箇所にはコメントを付けてください。

- オリジナルテーマ: [`@docusaurus/theme-classic`](https://docusaurus.io/docs/api/themes/@docusaurus/theme-classic)
- [オリジナルテーマのソース](https://github.com/facebook/docusaurus/tree/v3.10.2/packages/docusaurus-theme-classic/src/theme)

## スタイル

コンポーネントのスタイルを置く場所は、マークアップをレンダリングする側によって決まります。

- **eject した場合:** マークアップをこのリポジトリで管理するため、スタイルも同じ場所に置きます。`docusaurus swizzle --eject` が作成する上流の `styles.module.css` をコピーし、上流のルールを保ったまま、独自のルールを `/* CUSTOM CODE */` と `/* CUSTOM CODE END */` の間に追加します。
- **wrap した場合:** ラッパー自身のマークアップには、その `styles.module.css` でスタイルを指定します。ラッパー内だけで上流のマークアップに適用するルールも、`:global()` を使ってラッパーのクラス内に限定すれば、同じファイルに置けます。上流がそのマークアップをレンダリングするすべての場所に適用するルールは [src/css/theme](/src/css/theme) に置きます。
- **swizzle していない場合:** 上書きするルールは [src/css/theme](/src/css/theme) に置きます。

すでに `src/css/theme` にファイルがあるコンポーネントを wrap する場合、そのファイルは元の場所に残します。eject する場合は、ルールをコピー先の `styles.module.css` に移し、元のファイルと `custom.scss` の対応する `@use` を削除します。
