# Paquete de diseño · ALMA PIEBALD

Documento único de la Fase 5. Se escribe antes de generar y se consume en la Fase 8.
Toda la copy de aquí se monta **literal**. Los rangos numéricos son puntos de partida,
los valida el test de flick.

---

## 1. La premisa de marca

**El alma es la pieza de dentro que aguanta todo.** En una viga, en un cable, en un
violín, el alma es lo que no se ve y sostiene la estructura. Y *piebald* es el caballo
pío: nace con dos capas, una oscura y una clara, en el mismo cuerpo, y nadie le pregunta
nunca cuál de las dos mitades es el caballo de verdad.

ALMA PIEBALD vende una sola idea, y la página entera la enseña: **dos naturalezas, un
solo cuerpo**. El oficio de siempre y la máquina que no duerme, trabajando en el mismo
negocio. No sustituimos a nadie. Doblamos a todo el mundo.

Si una sección no sirve a esa idea, no entra en la página.

## 2. La paleta como tokens CSS

Sacada del mundo del vídeo: tierra tostada y luz ámbar en aire con polvo. Los valores
finales se ajustan del fotograma aprobado, después de la puerta del vídeo.

```css
:root{
  --canvas:#0E0C0B;              /* pardo casi negro, nunca negro puro */
  --canvas-deep:#080706;         /* pozos de sombra entre secciones */
  --panel:#191512;               /* tarjetas y superficies elevadas */
  --panel-edge:#2A231D;          /* bordes de 1px */
  --accent:#E9A542;              /* ámbar: el CTA y el énfasis raro */
  --accent-hover:#F7BC63;
  --accent-muted:rgba(233,165,66,.16); /* bordes, brillos, partículas */
  --earth:#8A5A38;               /* la capa oscura del pío */
  --text-primary:#F4EFE8;        /* blanco cálido, nunca blanco puro */
  --text-secondary:#A2968A;
}
```

## 3. El trío tipográfico

| Papel | Fuente | Pesos | Por qué |
|---|---|---|---|
| Display | **Fraunces** | 400, 600, 900 (opsz variable, SOFT/WONK) | Serif con oficio, escrita a mano hace siglos. Es "lo tradicional" en forma de letra. |
| Cuerpo | **Manrope** | 400, 500, 700 | Limpia y cálida, se lee sin esfuerzo. Es "lo que se entiende". |
| Mono | **Space Mono** | 400, 700 | Etiquetas pequeñas, cifras y numeración. Sabe a máquina de escribir y a terminal a la vez. |

Ni Inter ni Roboto en ningún sitio.

## 4. El mapa de bandas del héroe

| Banda | Rango (partida) | Momento del vídeo | Copy (literal) | Entrada |
|---|---|---|---|---|
| 1 | 0.00 a 0.27 | Las dos corrientes empiezan a caer, separadas y limpias | "Dos naturalezas." | fundido con subida de 24px |
| 2 | 0.22 a 0.50 | Descienden en paralelo, ganan velocidad, el polvo se enciende | "El oficio de siempre." | palabra a palabra, desenfoque a foco |
| 3 | 0.45 a 0.73 | Empiezan a trenzarse sin llegar a mezclarse | "La máquina que no duerme." | escala 0.96 a 1 con brillo ámbar |
| 4 | 0.68 a 0.97 | La trenza baja unida y se asienta | "En el mismo cuerpo." | fundido lento, resplandor que crece |
| settle | 0.90 a 0.97 | Fotograma final en reposo, trenza a la derecha | titular + subtítulo + CTA | escalonada, 90ms entre piezas |

Las bandas se solapan un tramo igual a la rampa: el relevo es un fundido cruzado, nunca un hueco. Validado con el test de flick.

La acción vive a la derecha del encuadre, así que **todas las bandas van a la izquierda**
y el carril de la acción se queda limpio.

## 5. Bloque del héroe estático (móvil y movimiento reducido)

- Titular: **Ponemos la IA a trabajar en negocios de verdad.**
- Subtítulo: Publicidad, contenido y agentes que atienden solos. Sin humo, sin permanencia y con las ventas a la vista.
- CTA: **Hablar por WhatsApp**

## 6. El guión de abajo del pliegue

Reescrito el 11/12/2026 con el enfoque de consultoría. Lo que se vende es el
camino hasta el cliente: dibujado, construido y enseñado. La web publicada
manda sobre este documento; si los dos no dicen lo mismo, el equivocado es
este.

Orden de secciones, cada una empujando al único CTA de WhatsApp.

1. **El problema** (lo que de verdad frena al comprador)
   - Antetítulo: EL PROBLEMA DE SIEMPRE
   - Titular: Lo tienes pensado. Y sigue sin existir.
   - Cuerpo: esa forma distinta de llegar al cliente que lleva años dando vueltas y nunca ha sido el momento. El enemigo no es la agencia: es la idea parada.
   - Balance a dos columnas. Lo que alquilas: un perfil en una red, un hueco en un anuncio, una web de plantilla, un informe cada mes, y tachado, algo tuyo. Lo que te queda: un camino propio al cliente, lo construido en tus cuentas, tu equipo sabiendo usarlo, y tachado, dependencia.

2. **Qué hacemos** (4 tarjetas, cada una con su motivo SVG)
   - El camino hasta tu cliente - por dónde te llega hoy, por dónde debería, y qué hay que construir para que exista.
   - Webs, apps y sitios - lo que el camino pida, montado y en tus cuentas.
   - Contenido y campañas - lo que recorre ese camino una vez abierto.
   - Agentes que atienden solos - el final del camino cuando tú no estás.
   - Nota: la lista nunca va sola. Siempre detras de para qué: llegar al cliente. Sin eso es un menú de agencia.

3. **Cómo trabajamos** (4 pasos, los cuatro con su motivo)
   - 01 Miramos - veinte minutos para ver por dónde te llega hoy un cliente y dónde se pierde. Gratis.
   - 02 Dibujamos - el camino que falta, antes de tocar nada. Sobre papel se cambia gratis.
   - 03 Montamos - la primera pieza funcionando en dos semanas, no medio año.
   - 04 Os damos las llaves - enseñamos a tu equipo a llevarlo. Es el paso que nos separa de una agencia y no se puede recortar.

4. **El momento interactivo: la calculadora**
   - Antetítulo: PÁSALE LA MANO POR ENCIMA
   - El visitante mueve las horas que se le van a la semana en publicar, responder, presupuestar y repetir el mismo informe. Sale lo que recupera al mes. Cifras suyas, no promesas nuestras.

5. **La prueba**
   - Antetítulo: SIN MAQUILLAJE
   - Titular: Somos nuevos. Esto es lo que si podemos enseñarte.
   - Tres datos con fuente en vez de testimonios inventados: 41% de pymes españolas con IA a diario; 2 semanas hasta tener funcionando la primera pieza; 0 el miedo tecnico, que lo que frena es no saber por dónde empezar.

6. **Preguntas de verdad** (ocho, las objeciones reales)
   - Y si la IA se equivoca - nada sale sin que lo mire una persona y se empieza por un trozo pequeño.
   - Va a sonar todo a robot - hablan con tus palabras y pasan la conversación seria a una persona.
   - Qué pasa con los datos de mis clientes - contrato de encargado de tratamiento y por escrito qué herramienta toca qué dato.
   - Cuánto tarda en verse algo - lo primero en dos semanas, venta entre uno y tres meses.
   - Hay permanencia - no, y lo construido queda en tus cuentas.
   - Y si luego quiero llevarlo yo - es el plan desde el principio: el paso 04 existe para eso.
   - Hace falta que yo entienda de IA - no, y no es tu trabajo saberlo.
   - No se por dónde empezar y me da algo de corte - es la respuesta más común que hay.

7. **Precio honesto**
   - Antetítulo: LO QUE CUESTA
   - Titular: Los números, antes de que preguntes.
   - Diagnóstico, 0 euros. El camino montado, precio cerrado antes de empezar, marcado como por dónde empieza casi todo el mundo. Seguimiento mensual.
   - Cierre: el diagnóstico de veinte minutos no cuesta nada y no lleva compromiso.

8. **Cierre y CTA**
   - Titular: Cuentaños que tienes en la cabeza.
   - Cuerpo: esa idea que llevas tiempo queriendo montar, o el proceso que sabes que se puede hacer mejor.
   - Botón: Hablar por WhatsApp
   - Microcopy bajo el botón: contesta una persona, suele tardar menos de una hora en horario de oficina.

9. **Pie**
   - Nombre, la frase Dos naturalezas, un solo cuerpo, enlaces y aviso legal.
   - Divulgacion, en positivo y a la vista: las imágenes y el vídeo de esta pagina están generados con IA por nosotros mismos. Es la mejor carta de presentación que tenemos.

**Formulario:** no hay formulario. El CTA es un enlace directo a WhatsApp con el mensaje ya
escrito, que es lo que menos fricción tiene con la pyme española. No hay backend, así que
no hay nada que pueda fallar en silencio ni ningún dato que se quede en un limbo.

## 7. El plano de la capa vectorial

Todo dibujado a mano en SVG, todo respetando movimiento reducido (estado final visible,
motores parados).

- **La marca pía:** un óvalo partido por una línea irregular, la mitad tierra y la mitad ámbar. Es el logotipo del encabezado y el favicon, y se repite a tamaño diminuto como viñeta de lista.
- **La línea que se dibuja sola:** un trazo vertical que baja por el margen izquierdo de la página, cosiendo sección con sección, que se dibuja según se hace scroll. Es la trenza del vídeo, continuada en la página.
- **Separadores de mancha:** el borde irregular de la mancha pía, usado como separador entre secciones en vez de una línea recta.
- **Partículas a nivel de susurro:** polvo ámbar muy tenue flotando en las secciones oscuras, densidad baja, pausado por movimiento reducido.
- **Numeración del proceso:** cifras grandes en Space Mono con un contorno ámbar que se rellena al entrar en pantalla.

## 8. La lista de ingeniería

El héroe se construye al estándar completo: vídeo traído como Blob detrás de un anillo de
carga honesto, tiempo mostrado interpolado con lerp normalizado por delta de tiempo en un
bucle rAF que descansa, cada búsqueda de fotograma con verja para que no se solapen,
escritura al DOM solo cuando el valor cambia, ritmo de bandas con meseta larga validada
por el test de flick, sistema de legibilidad de cuatro capas (scrim local que se ahonda
solo con su banda, sombra real, contraste medido contra el PEOR fotograma, y colocación en
la zona más calmada), las cinco puertas del héroe estático vivas con sus listeners, y la
página completa y bonita aunque el vídeo no cargue nunca. Más el estándar de sitio entero
animado: SVG que se dibujan, partículas a nivel de susurro, entrada única por momento y
easing en todo.

## 9. La verja de copy

Toda la copy de arriba se monta literal. La página construida tiene que pasar la verja de
la Fase 9 antes de que la vea nadie: cero rayas largas, cero palabras de catálogo
(leverage, seamless, empower, unlock, robust, actionable, data-driven, solutions), y el
barrido de tics de IA en el cuerpo de texto. Los recursos deliberados de marca escritos en
este paquete (el tríptico "Dos naturalezas", el remate corto "Sin humo, sin permanencia")
son oficio y se quedan.
