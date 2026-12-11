# Estado del proyecto · Web de ALMA PIEBALD

Última actualización: 11/12/2026

## Qué es

Web de empresa para **ALMA PIEBALD**, **consultoría de IA para marketing y
ventas**: dibuja la forma de llegar al cliente, construye lo que haga falta
(web, app, sitio, agente, campaña) y le enseña al cliente a llevarlo él.
Construida con la skill de webs cinematográficas: héroe con vídeo movido por
el scroll, y sitio real debajo.

- **Carpeta que se publica:** `sitio-alma-piebald/` (index.html + assets/)
- **Paquete de diseño:** `PAQUETE-DISENO-ALMA-PIEBALD.md` (raíz, no se publica)
- **Marca:** `marca/` — fotos de perfil, portadas de redes, textos de WhatsApp
  Business y biografías. No se publica con la web.
- **Rama:** `claude/empresa-ia-website-8jfpwd`

## Decisiones cerradas

| Punto | Decisión |
|---|---|
| Nombre | ALMA PIEBALD |
| Premisa | Dos naturalezas, un solo cuerpo. El alma es la pieza de dentro que aguanta; el pío es el caballo de dos capas. |
| Público | Quien tiene una idea, un proceso nuevo o uno que actualizar, y no sabe por dónde empezar |
| Propuesta de valor | El camino hasta el cliente: dibujado, construido y **enseñado**. El cuarto paso es lo que nos separa de una agencia. |
| Sensación | Futuro que se entiende |
| Llamada a la acción | WhatsApp directo a **+34 681 044 795** |
| Modelo de imagen | Seedream 5 Pro (ya usado) |
| Modelo de vídeo | **Kling 2.5**, dos tomas, 650 créditos |
| Formulario | No hay. Enlace directo a WhatsApp con mensaje escrito. |

## Hecho

- Web completa y funcionando: 9 secciones, calculadora interactiva de horas
  recuperadas, marca pía en SVG dibujada a mano, costura vertical que se
  dibuja con el scroll, polvo ámbar a nivel de susurro.
- Motor del héroe al estándar completo: vídeo como Blob con anillo de carga,
  lerp normalizado por delta, verja en las búsquedas de fotograma, escritura
  al DOM solo al cambiar, bandas con meseta larga y scrim local.
- Auditoría en navegador real (Playwright + Chromium) con un clip sintético
  de prueba. Verificado: el vídeo recorre su duración con el scroll y rebobina
  al subir, ningún tramo del héroe sin texto legible, las 4 bandas llegan a
  plena opacidad, la página queda completa sin vídeo, cero desbordamiento
  horizontal en escritorio y móvil, cero elementos invisibles con movimiento
  reducido, el titular no se mete bajo la barra en ventana corta.
- Verja de copy pasada: cero rayas largas, cero palabras de catálogo, cero
  tics de IA.
- Imagen de partida del vídeo generada y **aprobada**: dos corrientes cayendo
  (tierra y ámbar líquido) en aire con polvo, 2560x1440, tercio izquierdo
  limpio para los titulares. Está en la cuenta de Magnific
  (jennifernietotv@gmail.com), proyecto Personal, identificador `huHaBjdvqL`.
- **Vídeo del héroe montado.** Elegida la toma A (`ovC5Ukp829`, trenza suave):
  mantiene el tercio izquierdo oscuro, que es el carril de los rótulos, y acaba
  quieta. La B se abría hacia la izquierda y terminaba lavada en blanco.
  Re-codificado a 1600x900, CRF 21, fotograma clave cada 8 (verificado: 15
  claves en 121 fotogramas), 4,1 MB. De ahí salen `hero-poster.jpg` (primer
  fotograma) y `hero-ending.jpg` (último, recortado a 1200x630 para cuando
  compartan el enlace).
- Auditoría repetida con el vídeo real: el tiempo avanza siempre (0 a 4,99 s
  sobre 6.300 px de recorrido), rebobina al subir, las cuatro bandas entran y
  salen limpias, ningún tramo sin texto, cero errores de consola. Contraste del
  texto sobre el fondo ya compuesto: 3,8 en el peor píxel y 12,6 de media.

- **Reenfoque a consultoría (11/12/2026).** Reescritos el titular, el problema,
  los servicios, el proceso (de 3 a 4 pasos, el nuevo es «Os damos las llaves»),
  la prueba, el precio, las preguntas (de 6 a 8) y el cierre. Fuera «Kit
  Digital» de todo el repositorio. Bandas del héroe sin tocar, así que el vídeo
  no ha hecho falta recodificarlo. Auditoría completa repetida después: todo
  sigue pasando, cero errores de consola.
- **Marca puesta al día con el mismo mensaje.** Textos de WhatsApp Business y
  biografías de las cinco redes reescritos y medidos uno a uno contra el límite
  más estricto de cada campo (los diez entran). Las cuatro portadas
  regeneradas con la frase nueva y revisadas con la plantilla de avatar y
  recorte móvil: nada queda tapado ni fuera.

## Pendiente

1. **Confirmar el precio del seguimiento.** La tarjeta «Seguimiento» mantiene
   los **450 €/mes** de la etapa anterior, cuando lo que se vendía era otra
   cosa. El alcance ha cambiado y la cifra no está confirmada. La tarjeta del
   medio («El camino, montado») va a propósito sin número: pone «Precio
   cerrado», porque un precio inventado en una web es un precio que luego hay
   que defender.
2. **Publicar.** Falta decidir dónde: dominio propio
   (recomendado, p. ej. `almapiebald.es`), subdominio temporal de hosting, o
   GitHub Pages (ojo: la raíz del repo ya publica el gestor de torneos, habría
   que servir la web en una subcarpeta con una dirección poco presentable).
3. **Al publicar, corregir la etiqueta marcada `<!-- DEPLOY STEP -->`** en
   `index.html`: `og:image` apunta a `https://almapiebald.es/assets/hero-ending.jpg`,
   un dominio que todavía no existe. Hay que poner la dirección real.

## Avisos

- El conector de Magnific se cae y vuelve constantemente. Si no responde,
  reconectarlo desde claude.ai, Ajustes, Conectores.
- El conector de Magnific no puede descargar archivos por sí solo: el proxy
  bloquea `magnific.com` y `pikaso.cdnpk.net`. Se resolvió añadiendo esos tres
  dominios a la lista del entorno `clauderoutine` (no al Predeterminado). La
  ruta que funciona para bajar material es `projects_download_zip` seguido de
  `projects_download` con action `status`, que devuelve un enlace del CDN.
- La toma descartada (`bxsOAGB5Y2`, la hélice) sigue en Magnific por si acaso.

## Vista previa navegable

`construir-vista-previa.py` empaqueta la web en un solo archivo HTML y lo deja
en la raíz, fuera de la carpeta que se publica. Ese archivo está publicado como
artefacto privado en:

    https://claude.ai/artifact/JS5StonxYwbZeTZ9cLicgs

El vídeo y el póster NO van incrustados en ese archivo: se publican como
archivos de apoyo del artefacto, en las mismas rutas `assets/` que pide el
código. Para actualizarlo hay que volver a publicar el mismo archivo pasando
`files` con esos dos medios, o se queda sin ellos.
