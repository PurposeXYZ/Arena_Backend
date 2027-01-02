set -e
npx esbuild main.js --bundle --format=esm --outfile=out.js --log-level=warning
