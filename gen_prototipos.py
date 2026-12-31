import pathlib

src = pathlib.Path('prototipos/A/index.html').read_text(encoding='utf-8')

def replace_once(s, old, new):
    if old not in s:
        raise SystemExit(f'not found: {old}')
    return s.replace(old, new, 1)

# ---------- Prototipo B ----------
b = src
b = replace_once(b, '<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap" rel="stylesheet">',
                  '<link href="https://fonts.googleapis.com/css2?family=Georgia:wght@400;700&display=swap" rel="stylesheet">')
b = replace_once(b, "font-family: 'Roboto', sans-serif;", "font-family: 'Georgia', serif;")
b = replace_once(b, 'title>Traspaso - Prototipo A<', 'title>Traspaso - Prototipo B<')
b = replace_once(b, 'const config = {\n  title: "Traspaso - Prototipo A",', 'const config = {\n  title: "Traspaso - Prototipo B",')
# palette day
b = b.replace('ground: 0xdddddd,', 'ground: 0xfff0c0,')
b = b.replace('street: 0xcccccc,', 'street: 0xffe0b2,')
b = b.replace('building: 0xaabbcc,', 'building: 0xffcc80,')
b = b.replace('tree: 0x33aa33,', 'tree: 0x66bb6a,')
b = b.replace('cart: 0xccaa66,', 'cart: 0xffab91,')
b = b.replace('pedestrian: 0xffaa00,', 'pedestrian: 0xff7043,')
b = b.replace('ambient: 0x404040,', 'ambient: 0xffe0b2,')
# night palette
b = b.replace('ground: 0x222244,', 'ground: 0x2b2b2b,')
b = b.replace('street: 0x333355,', 'street: 0x444444,')
b = b.replace('building: 0x111133,', 'building: 0x222222,')
b = b.replace('tree: 0x005500,', 'tree: 0x004d00,')
b = b.replace('cart: 0xaa5533,', 'cart: 0x800000,')
b = b.replace('pedestrian: 0xff8800,', 'pedestrian: 0xff6600,')
b = b.replace('ambient: 0x001133,', 'ambient: 0x111111,')
b = b.replace('dir: 0x0000ff,', 'dir: 0xaaaaaa,')
b = b.replace('point: 0xffffff,', 'point: 0x111111,')
b = b.replace('dirIntensity: 0.3,', 'dirIntensity: 0.5,')
b = b.replace('pointIntensity: 0.5', 'pointIntensity: 0.6')
# rector
b = b.replace('Idea rectora: La noche potencia el comercio: luces artificiales y sombras alargadas.',
                'Idea rectora: El sol ilumina los negocios: precios y tráfico en pleno día.')
# pedestrian geometry: Box
b = b.replace('const geo = new THREE.CapsuleGeometry(0.3, 0.8, 4, 8);', 'const geo = new THREE.BoxGeometry(0.6, 0.6, 0.6);')
b = b.replace('group.position.set(x, 0.8, z);', 'group.position.set(x, 0.6, z);')
pathlib.Path('prototipos/B/index.html').write_text(b, encoding='utf-8')

# ---------- Prototipo C ----------
c = src
c = replace_once(c, '<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap" rel="stylesheet">',
                  '<link href="https://fonts.googleapis.com/css2?family=Courier+New:wght@400;700&display=swap" rel="stylesheet">')
c = replace_once(c, "font-family: 'Roboto', sans-serif;", "font-family: 'Courier New', monospace;")
c = replace_once(c, 'title>Traspaso - Prototipo A<', 'title>Traspaso - Prototipo C<')
c = replace_once(c, 'const config = {\n  title: "Traspaso - Prototipo A",', 'const config = {\n  title: "Traspaso - Prototipo C",')
# palette day
c = c.replace('ground: 0xdddddd,', 'ground: 0xf0e6ff,')
c = c.replace('street: 0xcccccc,', 'street: 0xd1c4e9,')
c = c.replace('building: 0xaabbcc,', 'building: 0xb39ddb,')
c = c.replace('tree: 0x33aa33,', 'tree: 0x7e57c2,')
c = c.replace('cart: 0xccaa66,', 'cart: 0x9575cd,')
c = c.replace('pedestrian: 0xffaa00,', 'pedestrian: 0x7e57c2,')
c = c.replace('ambient: 0x404040,', 'ambient: 0xe1bee7,')
# night palette
c = c.replace('ground: 0x222244,', 'ground: 0x1a1a2e,')
c = c.replace('street: 0x333355,', 'street: 0x16213e,')
c = c.replace('building: 0x111133,', 'building: 0x0f0f23,')
c = c.replace('tree: 0x005500,', 'tree: 0x000080,')
c = c.replace('cart: 0xaa5533,', 'cart: 0x4a148c,')
c = c.replace('pedestrian: 0xff8800,', 'pedestrian: 0xff00ff,')
c = c.replace('ambient: 0x001133,', 'ambient: 0x0a0a1a,')
# rector
c = c.replace('Idea rectora: La noche potencia el comercio: luces artificiales y sombras alargadas.',
                'Idea rectora: El crepúsculo une lo industrial con lo residencial: el horizonte decide la demanda.')
# pedestrian geometry: sphere
c = c.replace('const geo = new THREE.CapsuleGeometry(0.3, 0.8, 4, 8);', 'const geo = new THREE.SphereGeometry(0.4, 8, 8);')
pathlib.Path('prototipos/C/index.html').write_text(c, encoding='utf-8')
print('done')
