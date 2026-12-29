"""Örnek veriyle çalışan, sunucuya bağlanmayan tek dosyalık önizleme üretir: python3 arac/onizleme.py cikti.html"""
import base64, re, sys
oku = lambda p: open(p, encoding='utf-8').read()
s = oku('index.html')
s = re.sub(r'<link rel="(?:preload|manifest|icon|apple-touch-icon)"[^>]*>\n', '', s)
s = re.sub(r'<script src="(?:lib/[^"]*|js/ayar\.js[^"]*)"></script>\n', '', s)
def css(m):
    c = oku(m[1])
    return '<style>' + re.sub(r'url\(\.\./(font/[^)]+)\)', lambda f: 'url(data:font/woff2;base64,' + base64.b64encode(open(f[1], 'rb').read()).decode() + ')', c) + '</style>\n'
s = re.sub(r'<link rel="stylesheet" href="([^"?]+)[^>]*>\n', css, s)
s = re.sub(r'<script src="([^"?]+)[^>]*></script>', lambda m: '<script>' + oku(m[1]).replace('</script', '<\\/script') + '</script>', s)
s = s.replace('<title>Genç Burgaz</title>', '<title>Genç Burgaz V2 önizleme</title>')
s = s.replace(', viewport-fit=cover', '').replace('</title>', '</title>\n<meta name="claude:search" content="Genç Burgaz V2 gençlik uygulamasının denenebilir önizlemesi. Etkinlik, fikir, kulüp, puan ve fırsat ekranları örnek veriyle çalışır; yazılanlar yalnızca bu tarayıcıda kalır.">', 1)
open(sys.argv[1], 'w', encoding='utf-8').write(s)
