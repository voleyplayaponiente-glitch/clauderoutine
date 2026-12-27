# CLAUDE.md — Gestor de Torneos de Vóley Playa

Memoria del proyecto para Claude Code. Léelo al empezar cualquier sesión en este repo.

## Qué es
Aplicación web **responsive** y **PWA offline-first** (en español) para gestionar
cuadros de competición de torneos de vóley playa: fase de grupos + fase final
eliminatoria, con **varias categorías independientes** por torneo (p. ej. SUB-17
y SÉNIOR), formatos de **8/16/32 equipos**. Estética estilo Apple, modo claro/oscuro.

- **App en producción:** https://voleyplayaponiente-glitch.github.io/clauderoutine/
- **Repo:** voleyplayaponiente-glitch/clauderoutine
- **Rama de desarrollo:** `claude/tournament-bracket-manager-gvrcdt`
- **Rama base / default:** `main` (se creó como commit inicial vacío; el repo estaba vacío)
- **PR principal:** #1 (rama → `main`)

## Stack (decisión deliberada)
Vite + React + TypeScript + Tailwind CSS v4 + Zustand + IndexedDB (idb-keyval),
jsPDF + jspdf-autotable (PDF), qrcode (QR), vite-plugin-pwa (PWA), Vitest (tests).

**No** se usa Next.js/Prisma/SQLite a propósito: el requisito central es funcionar
sin conexión sin perder resultados → arquitectura 100 % cliente con IndexedDB,
desplegable como PWA estática. El motor de cálculo queda aislado en TS puro para
poder añadir sincronización remota (PostgreSQL) en el futuro sin reescribir lógica.

## Comandos
```bash
npm install
npm run dev      # desarrollo (http://localhost:5173)
npm test         # 65 pruebas unitarias (Vitest) del motor
npm run build    # tsc -b && vite build  (usa GITHUB_PAGES=true para base /clauderoutine/)
npm run preview  # previsualizar producción / PWA
```

## Arquitectura
Jerarquía de datos: `Torneo → Categoría[] → {CompetitionConfig, Team[], Group[], Match[], manualTiebreaks}`.
Cada categoría es totalmente independiente (equipos, grupos, resultados, cuadro, color).

- `src/engine/` — **motor puro en TS, separado de la UI** (aquí vive la lógica):
  - `standings.ts` — clasificación + desempates reordenables. Usa **partición
    jerárquica** con mini-liga de enfrentamiento directo (correcta ante empates
    cíclicos de 3 equipos). NO usar comparación pairwise de h2h.
  - `groups.ts` / `fixtures.ts` — sorteo (cabezas de serie, keep-apart) + round-robin.
  - `bracket.ts` — genera/resuelve cuadro 8/16/32; `buildFirstRoundSeeds` evita
    cruces del mismo grupo antes de la final; propaga ganadores hasta el campeón.
    `resolveBracket` es **genérica** (propaga `winnerTo`/`loserTo`) y la reutiliza el
    formato de doble eliminación.
  - `doubleElim.ts` — formato alternativo de fase final: **doble eliminación con
    divisiones Oro/Plata** (cuadro de ganadores + perdedores + gran final, con **byes**
    para un nº de equipos que no sea potencia de 2). `seedDivisions` reparte equipos a
    Oro/Plata; `generateDoubleElimination` crea ambos cuadros; `podio` devuelve
    🥇🥈🥉 por división (bronce = perdedor de la final del cuadro de perdedores).
  - `schedule.ts` — horarios/pistas + detección de conflictos (ignora BYE).
  - `match.ts` — cómputo/validación de resultados (mejor de 3 / a un set, dif. 2);
    `effectiveScoring(config, group?)` permite **puntuación por grupo**; `isBye`/sentinela
    `BYE` para auto-avance en cuadros con byes.
  - `defaults.ts` — config y colores por defecto.
- `src/lib/` — persistencia (IndexedDB), store helpers de categoría, CSV, PDF, backup JSON, demo, router hash.
- `src/store/store.ts` — estado global (Zustand) + persistencia con debounce.
- `src/screens/` — 13 pantallas. `src/components/` — UI reutilizable.

## Reglas de negocio clave
- Clasificación por defecto: PG → dif. sets → sets favor → dif. puntos → puntos favor → enfrentamiento directo → manual. **Orden configurable** en la pantalla de config.
- Formatos por defecto: 8→2 grupos, 16→4, 32→8; clasifican 2 por grupo; partido 3.º puesto activable.
- Al guardar/corregir un resultado se recalculan clasificación y cuadro; avisa si el cambio afecta rondas posteriores.
- **Formato de fase final configurable** (`config.formatoFinal`): `eliminacion_simple`
  (por defecto, un campeón por categoría) o `doble_oro_plata` (doble eliminación con
  divisiones **Oro** y **Plata**: los `clasificadosPorGrupo` primeros de cada grupo → Oro,
  el resto → Plata, según `config.criterioDivision='primeros_de_grupo'`). Cada división
  tiene su podio (1º oro, 2º plata, 3º = perdedor de la final del cuadro de perdedores,
  sin partido extra). Se elige en la pantalla de Configuración.
- **Puntuación configurable por grupo**: override opcional en `Group` (`puntosPorSet`,
  `puntosSetDecisivo`, `alMejorDeTres`, `diferenciaDosPuntos`, `resultadoLibre`) vía
  `effectiveScoring`; permite, p. ej., grupos de 4 a 21 y de 5 a 15 en la misma categoría.
  Se aplica en la clasificación y en la validación del modal de resultado.
- **Marcador libre** (`config.resultadoLibre`, también por grupo): no se exige llegar a
  `puntosPorSet`; se admite cualquier marcador y gana quien tenga más puntos (se mantiene
  la diferencia de 2 y el no empate). Útil cuando los grupos juegan a tope distinto.
- **Cociente de puntos** (`cociente_puntos`): criterio de desempate reordenable = Σ puntos
  a favor ÷ Σ puntos en contra. Neutral ante 21 vs 15 (no premia las escalas altas). Se
  muestra como columna «Coc.» en la clasificación.
- **Jugadores por equipo configurable** por categoría (`config.jugadoresPorEquipo`, p. ej. 2 en 2x2, 5/6 otras). Se aplica a equipos nuevos; el modal de equipo pinta ese nº de campos.
- **Subcategoría por equipo** (`Team.subcategoria`, p. ej. SUB-17/SUB-15 compitiendo en la misma competición SUB-17). Lista definible en `config.subcategorias`; en la pantalla de Equipos hay columna + filtro tipo pestaña.
- Migración: `migrateTournament` en `store.ts` rellena `jugadoresPorEquipo`/`subcategorias`/`formatoFinal`/`criterioDivision`/`resultadoLibre` y añade `cociente_puntos` al orden de desempates en datos guardados antiguos (aplicado en init/import/replaceAll).
- CSV: exporta `Jugador1..N` + `Subcategoria`; importación por cabecera (compatible con exports antiguos de 2 jugadores) con respaldo posicional.

## Recetas operativas de torneos (aprendido montando el Benidorm)
- **El cuadro se resuelve al cargar/importar/restaurar:** `migrateTournament` (store.ts) pasa
  cada categoría por `refreshCategory` tras migrar, además de al guardar un resultado. Por eso
  un JSON importado con los grupos ya jugados muestra los equipos reales en los cruces, no solo
  «2º Grupo D». Si alguna vez vuelven a salir placeholders con grupos completos, revisar que
  esa resolución en `migrateTournament` siga activa.
- **Tarjetas del cuadro** (`BracketView.tsx`, `sideInfo`): cuando el equipo está resuelto se
  muestra **nombre + origen** («1º Grupo A» como 2.ª línea pequeña) en los cruces de 1.ª ronda
  (los que tienen `seedLocal`/`seedVisitante`); en rondas posteriores, solo el nombre.
- **Reparto Oro/Plata por nº de parejas:** se controla con `config.clasificadosPorGrupo`
  (criterio `primeros_de_grupo`): los N primeros de **cada** grupo → Oro, el resto → Plata.
  Ej. 4 grupos con N=3 → Oro 12; N≥tamaño del grupo mayor → **todas a Oro** (Plata vacía, sin
  cuadro). `seedDivisions` tolera N mayor que el tamaño de un grupo (omite rangos inexistentes).
- **Cambiar el reparto en un torneo YA JUGADO sin perder resultados:** NO regenerar desde cero
  (el generador crea partidos vacíos). Receta: cargar el backup, cambiar
  `clasificadosPorGrupo` por categoría, **conservar** los `matches` de `phase==='grupos'`
  (con sus resultados), eliminar los de `phase==='cuadro'` y regenerar solo los cuadros con
  `generateDoubleElimination(groups, config, maxNumeroGrupo+1)`. Opcional: pre-resolver con
  `refreshCategory` antes de guardar el JSON. (Scripts de ejemplo en el scratchpad de la sesión.)
- **Seed/siembra por rendimiento con cociente:** calcular con el **motor real**
  (`computeStandings` por grupo) sobre el backup con resultados; ordenar cada división por
  `% victorias → cociente (PF÷PC) → PF`. El cociente desempata grupos que juegan a 21 vs 15
  (neutral a la escala). Nota: dentro del grupo el 1.er criterio es *partidos ganados*, así que
  3 victorias van por delante de 2 aunque el cociente sea menor.
- **Puntuación por grupo:** grupos de 4 suelen ir a 21 y los de 5 a 15; con `resultadoLibre`
  activo no se exige llegar al tope, solo diferencia de 2 y no empate. Se fija como override en
  cada `Group` (`puntosPorSet`, etc.) y se aplica vía `effectiveScoring`.
- **Importar en la PWA:** Copia de seguridad → Restaurar usa `replaceAll` (**reemplaza TODOS**
  los torneos, no fusiona). Tras desplegar, recordar al usuario recargar la PWA (Cmd+R ×2 o
  Cmd+Q) para tener el código nuevo antes de importar; recargar no borra IndexedDB.

## Convenciones
- Interfaz **en español**; mensajes de error en español.
- Mantener el motor sin dependencias de React (testeable de forma aislada).
- Añadir categorías nuevas (SUB-10, veteranos, mixto…) NO debe requerir tocar el núcleo.
- `crypto.randomUUID` con fallback en `src/engine/id.ts`; evitar `Date.now()`/`Math.random()` dentro del motor puro salvo en sorteo/id.

## CI / Despliegue
- `.github/workflows/deploy.yml`: en push a `main` **o** a la rama de desarrollo → job `build`
  (tests del vóley + build con `GITHUB_PAGES=true`; además `npm ci`/test/build de la app de
  **finanzas** en `finanzas/` y la combina en `dist/finanzas/`) → job `deploy` a GitHub Pages.
- **IMPORTANTE — qué rama despliega de verdad:** el entorno `github-pages` tiene **reglas de
  protección de rama** que **solo permiten desplegar desde la rama de desarrollo**
  `claude/tournament-bracket-manager-gvrcdt`. Un push a `main` ejecuta el `build`, pero el
  `deploy` se **rechaza** (*"Branch 'main' is not allowed to deploy to github-pages due to
  environment protection rules"*). Por tanto **la rama de desarrollo es la que mantiene la
  producción; fusionar a `main` NO despliega**. Para publicar un cambio hay que llevarlo a la
  rama de desarrollo y hacer push (p. ej. tras fusionar el PR a `main`, `cherry-pick` o merge
  de ese commit sobre la rama de desarrollo y push).
- Si se quisiera que `main` desplegara, cambiarlo en **Settings → Environments → github-pages →
  Deployment branches** (añadir `main` o «All branches»).
- Pages está en **Settings → Pages → Source: GitHub Actions**. El token por defecto no puede
  crear el site solo; requirió activación manual una vez (`enablement: true`).

## Estado / pendientes
Terminado: todo el flujo funcional + **65 tests** + PWA + export PDF/CSV + backup JSON + vista pública/QR + jugadores por equipo configurables + subcategoría de equipo con filtro + **doble eliminación Oro/Plata** + **puntuación por grupo** + **marcador libre** + **cociente de puntos**.
Ampliable: drag-and-drop en calendario (hoy edición por selectores), siembra automática de mejores terceros en el cuadro, «bracket reset» / partido de bronce dedicado en la doble eliminación, sincronización remota PostgreSQL, export `.xlsx` nativo.

## Notas de uso (PWA instalada)
- Es PWA con `registerType: 'autoUpdate'`. Tras un despliegue nuevo, en la app instalada basta **recargar** (Mac: Cmd+R, a veces dos veces); si persiste lo antiguo, **Cmd+Q y reabrir**. Recargar/actualizar **no borra datos** (IndexedDB local); solo se pierden con «Borrar todos los datos» o limpieza manual del navegador.
