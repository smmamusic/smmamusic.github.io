# Builds maskable.svg (full-bleed, artwork in the central 80% safe zone) from icon.svg
s = open('icon.svg').read()
s = s.replace('<clipPath id="r"><rect width="1024" height="1024" rx="230"/></clipPath>', '')
s = s.replace('<g clip-path="url(#r)">', '<g>')
s = s.replace('<g id="fg">', '<g id="fg" transform="translate(102.4 102.4) scale(0.8)">')
open('maskable.svg', 'w').write(s)
