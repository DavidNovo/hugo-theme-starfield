+++
title = '{{ .File.ContentBaseName | replaceRE `^\d{4}-\d{2}-\d{2}-` "" | replaceRE "-" " " | strings.FirstUpper }}'
draft = true
description = ''
tags = []
# Optional: a shorter URL than the one taken from the file name, e.g. slug = 'warp-math' -> /blog/warp-math/
# slug = ''
# Optional: unlisted. Published at its URL, but left out of every list, the sitemap and the feeds,
# and search engines are asked not to index it.
# build = { list = 'never' }
+++

Write the post here.
