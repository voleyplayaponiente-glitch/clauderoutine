# Fotos de perfil · ALMA PIEBALD

Cuatro opciones de foto de perfil para WhatsApp, Instagram, LinkedIn y Facebook.
Todas en 1024x1024 PNG: de ahí para abajo valen para cualquier red (WhatsApp
pide 640 como mínimo, Instagram muestra 320, LinkedIn 400).

Todas están diseñadas dentro del círculo, porque todas esas redes recortan la
foto en redondo. Y todas se probaron a 48 px, que es el tamaño al que aparece
un contacto en la lista de chats de WhatsApp: si a ese tamaño no se distingue,
no sirve de nada que sea bonita en grande.

| Archivo | Qué es | Dónde va mejor |
|---|---|---|
| `perfil-1-marca.png` | La marca pía de la web: ámbar sobre tierra | Coherencia total con la web |
| `perfil-2-monograma-oscuro.png` | La A partida en sus dos capas, campo tierra | WhatsApp, fondos oscuros |
| `perfil-3-monograma-ambar.png` | La misma A, campo ámbar | Instagram y LinkedIn, donde el muro es blanco |
| `perfil-4-materia.png` | El mismo corte, con la tierra real del vídeo | Cuando se quiera algo menos plano |

`prueba-de-tamanos.png` enseña las cuatro a 48, 96 y 160 px y dentro de una
lista de chats.

## Regenerarlas

`generador-perfiles.html` las dibuja. No son imágenes pintadas a mano: son el
mismo SVG de la marca que lleva la web, así que cambiar un color en la web y
aquí da exactamente el mismo resultado. Necesita `hero-poster.jpg` al lado
(está en esta carpeta) para la opción 4.

Para volver a sacarlas, abrir el HTML en un navegador y capturar cada bloque
de 1024x1024, o repetir el render con Playwright.
