#!/usr/bin/env python3
"""Empaqueta la web de ALMA PIEBALD en un solo archivo HTML.

El sitio real vive en sitio-alma-piebald/ repartido en index.html, style.css y
app.js. Para publicarlo como artefacto de claude.ai hace falta un archivo unico
y sin etiquetas html/head/body, porque el artefacto pone su propio esqueleto.

El CSS y el JS se incrustan dentro del archivo. El video y la portada NO: son
binarios, asi que se publican como archivos de apoyo del artefacto en las mismas
rutas assets/ que pide el codigo. Por eso aqui se dejan las referencias intactas.

    python3 construir-vista-previa.py

Sale preview-alma-piebald.html en la raiz del repositorio, FUERA de la carpeta
que se publica, para que nunca acabe subido al servidor.
"""
import io
import os
import re

RAIZ = os.path.dirname(os.path.abspath(__file__))
SITIO = os.path.join(RAIZ, 'sitio-alma-piebald')
SALIDA = os.path.join(RAIZ, 'preview-alma-piebald.html')

# lo que el artefacto tiene que publicar al lado del HTML
MEDIOS = ('assets/hero-scrub.mp4', 'assets/hero-poster.jpg')

FUENTES = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
    '<link href="https://fonts.googleapis.com/css2?'
    'family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,900&'
    'family=Manrope:wght@400;500;700&'
    'family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">'
)


def leer(*partes):
    with io.open(os.path.join(SITIO, *partes), encoding='utf-8') as f:
        return f.read()


def main():
    html = leer('index.html')
    css = leer('assets', 'style.css')
    js = leer('assets', 'app.js')

    cuerpo = re.search(r'<body[^>]*>(.*)</body>', html, re.S).group(1)
    cuerpo = cuerpo.replace('<script src="assets/app.js"></script>', '')

    # el titulo es el nombre del artefacto en la galeria: solo el nombre
    partes = ['<title>ALMA PIEBALD</title>', FUENTES,
              '<style>\n' + css + '\n</style>', cuerpo.strip(),
              '<script>\n' + js + '\n</script>']
    salida = '\n'.join(partes)

    # el JS tiene que seguir pidiendo los medios por su ruta: si alguien los
    # desactiva, la vista previa cae al heroe fijo sin avisar
    for ruta in MEDIOS:
        if ruta not in salida:
            raise SystemExit('La vista previa ya no pide ' + ruta)
    if '<link rel="stylesheet" href="assets/style.css">' in salida:
        raise SystemExit('El CSS quedo enlazado en vez de incrustado')

    with io.open(SALIDA, 'w', encoding='utf-8') as f:
        f.write(salida)

    faltan = [r for r in MEDIOS if not os.path.exists(os.path.join(SITIO, r))]
    print('Escrito %s (%d bytes)' % (SALIDA, os.path.getsize(SALIDA)))
    print('Publicar junto a el: ' + ', '.join(MEDIOS))
    if faltan:
        print('AVISO: faltan en disco: ' + ', '.join(faltan))


if __name__ == '__main__':
    main()
