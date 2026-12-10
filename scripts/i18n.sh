#!/bin/bash
set -o errexit
set -o nounset

JA_DOCS=i18n/ja/docusaurus-plugin-content-docs/current

mkdir -p "$JA_DOCS"
curl -fsSL https://github.com/ionic-team/ionic-docs/archive/refs/heads/translation/jp.tar.gz |
  tar -zxf - -C "$JA_DOCS/" --strip-components 2 ionic-docs-translation-jp/docs
# node scripts/api-ja.mjs

# The native plugin and CLI command pages are generated in English only. Copy
# them in, so relative links to them from translated pages resolve.
mkdir -p "$JA_DOCS/native" "$JA_DOCS/cli/commands"
cp -R docs/native/. "$JA_DOCS/native/"
cp -R docs/cli/commands/. "$JA_DOCS/cli/commands/"

# A page with no translation falls back to its English file in docs/, where a
# relative link such as ../native/haptics.mdx resolves next to that file
# instead of in the ja folder, so the ja build can't find the page it links to.
# Copy every untranslated file in, so all ja pages and their links resolve from
# one folder. Translated files are kept as they are.
(cd docs && find . -type f) | while IFS= read -r file; do
  [ -e "$JA_DOCS/$file" ] && continue
  mkdir -p "$JA_DOCS/$(dirname "$file")"
  cp "docs/$file" "$JA_DOCS/$file"
done
