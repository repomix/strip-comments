#!/usr/bin/env bash
set -euo pipefail

npm install --ignore-scripts --no-save ./package.tgz publint@0.3.25 \
  ts5@npm:typescript@5.9.3 ts6@npm:typescript@6.0.3 typescript@7.1.2 \
  esbuild@0.28.2 rolldown@1.5.1 webpack@5.114.2 webpack-cli@7.3.3
bin=node_modules/.bin
"$bin/publint" --strict --pack false node_modules/@repomix/strip-comments
for compiler in ts5 ts6 typescript; do
  tsc="node_modules/$compiler/bin/tsc"
  "$tsc" --strict --skipLibCheck false --noEmit --module nodenext test/package/consumer.{cts,mts}
  "$tsc" --strict --skipLibCheck false --noEmit --module preserve --moduleResolution bundler test/package/consumer.mts test/package/esbuild-require.cts
done

entry=test/package/import.mjs
"$bin/esbuild" "$entry" --bundle --platform=node --format=esm --outfile=esbuild.mjs
node esbuild.mjs
"$bin/rolldown" "$entry" --platform node --file rolldown.mjs
node rolldown.mjs
"$bin/webpack" --entry "./$entry" --target node --mode production --output-filename webpack.cjs
node dist/webpack.cjs
"$bin/esbuild" test/package/esbuild-require.cts --bundle --platform=node --outfile=esbuild.cjs
node esbuild.cjs
