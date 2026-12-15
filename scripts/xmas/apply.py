"""Adds the decorations to the pages. Stops if a page is not as expected."""
def sub(p, a, b):
    t = open(p, encoding='utf-8', newline='').read()
    assert t.count(a) == 1, (p, a, t.count(a))
    open(p, 'w', encoding='utf-8', newline='').write(t.replace(a, b))
sub('index.html', '\n<script src="config.js"></script>\n', '\n<script src="xmas.js"></script>\n<script src="config.js"></script>\n')
sub('install.html', '</main>\n<script>', '</main>\n<script src="xmas.js"></script>\n<script>')
sub('sw.js', 'smma-shell-v14', 'smma-shell-v15')
sub('sw.js', "'icon-192.png', 'icon-512.png', 'favicon.png'];", "'icon-192.png', 'icon-512.png', 'favicon.png',\n  'xmas.js', 'xmas/garland.webp', 'xmas/side-left.webp', 'xmas/side-right.webp', 'xmas/corner-left.webp', 'xmas/corner-right.webp'];")
