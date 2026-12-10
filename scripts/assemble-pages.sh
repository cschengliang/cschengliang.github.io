#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
dest="${1:-"$root/_site"}"

if [[ ! -d "$root/docs" ]]; then
  echo "docs/ is missing. Run npm run docs:build first." >&2
  exit 1
fi

rm -rf "$dest"
mkdir -p "$dest"
cp "$root/index.html" "$root/favicon.svg" "$root/robots.txt" "$dest/"
touch "$dest/.nojekyll"
cp -a "$root/docs" "$dest/docs"

write_redirect() {
  local target="$1"
  mkdir -p "$(dirname "$target")"
  cat <<'EOF' > "$target"
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=/">
<link rel="canonical" href="https://cschengliang.github.io/">
<title>正在跳转…</title>
<script>location.replace('/')</script>
</head>
<body><p>正在跳转到 <a href="/">首页</a>…</p></body>
</html>
EOF
}

if [[ ! -f "$dest/docs/index.html" ]]; then
  write_redirect "$dest/docs/index.html"
fi

if [[ ! -f "$dest/docs/blog/index.html" ]]; then
  write_redirect "$dest/docs/blog/index.html"
fi
