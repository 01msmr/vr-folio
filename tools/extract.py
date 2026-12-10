import base64, pathlib, re, sys

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
(out / 'media').mkdir(parents=True, exist_ok=True)
(out / 'fonts').mkdir(exist_ok=True)
n = 0

def save(m):
    global n
    key, kind, data = m['key'], m['kind'], base64.b64decode(m['data'])
    if kind.startswith('font'):
        n += 1
        path = f'fonts/font{n}.woff2'
    else:
        path = f'media/{key}.jpg'
    (out / path).write_bytes(data)
    return (m['pre'] or '') + path

html = re.sub(r"(?P<pre>(?P<key>\w+):')?data:(?P<kind>[\w/+-]+);base64,(?P<data>[A-Za-z0-9+/=]+)",
              save, src.read_text(encoding='utf-8'))
(out / 'index.html').write_text(html, encoding='utf-8')
