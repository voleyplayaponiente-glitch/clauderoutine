// Importación del cuadrante mensual desde Excel: la app genera una plantilla
// por centro y mes (días en filas, trabajadores en columnas, precargada con lo
// que ya haya) y, al subirla rellenada, vuelca los turnos de golpe.
// La interpretación de cada celda vive en el motor (shared/importar.ts, con tests).
import ExcelJS from 'exceljs'
import { empresas, centros, trabajadores, cuadrantes } from '../db/repos'
import { parsearCeldaTurno } from '../../shared/importar'
import { trabajadorDeBaja } from '../../shared/calculos'
import { DIAS_SEMANA_CORTO, MESES, diaSemanaIso, hoyIso } from '../../shared/fechas'
import type { Trabajador, Turno } from '../../shared/types'

const MAGIA = 'GL-CUADRANTE-1'

function cabeceraTrabajador(t: Trabajador): string {
  const nombre = `${t.apellidos}, ${t.nombre}`.trim().replace(/^,\s*/, '')
  return t.codigo ? `${t.codigo} · ${nombre}` : nombre
}

function textoDeTurno(t: Turno, centroId: number): string {
  if (t.situacion === 'libre') return 'L'
  if (t.situacion === 'vacaciones') return 'V'
  if (t.situacion === 'baja') return 'B'
  if (t.situacion === 'festivo') return 'F'
  if (t.situacion === 'permiso') return 'P'
  // trabaja: solo se precarga si es de ESTE centro (los de otro centro se dejan en blanco)
  if (t.centro_id !== centroId) return ''
  const tramos = [
    t.entrada1 && t.salida1 ? `${t.entrada1}-${t.salida1}` : '',
    t.entrada2 && t.salida2 ? `${t.entrada2}-${t.salida2}` : ''
  ].filter(Boolean)
  return tramos.join(' y ')
}

/** Plantilla Excel del cuadrante de un centro y mes, precargada con los turnos actuales. */
export async function bufferPlantillaCuadrante(
  empresaId: number,
  centroId: number,
  anio: number,
  mes: number
): Promise<Buffer> {
  const empresa = empresas.obtener(empresaId)
  const centro = centros.obtener(centroId)
  if (!empresa || !centro) throw new Error('Empresa o centro no encontrados')
  const hoy = hoyIso()
  const lista = trabajadores
    .listar({ empresaId, centroId })
    .filter((t) => !trabajadorDeBaja(t, hoy))

  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Cuadrante')
  ws.columns = [{ width: 9 }, ...lista.map(() => ({ width: 26 }))]

  ws.mergeCells(1, 1, 1, Math.max(2, lista.length + 1))
  ws.getCell('A1').value = `CUADRANTE — ${centro.nombre} — ${MESES[mes - 1]} ${anio}`
  ws.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FF1D4ED8' } }
  ws.mergeCells(2, 1, 2, Math.max(2, lista.length + 1))
  ws.getCell('A2').value =
    'Horario: 10:00-16:00 · partido: 10:00-14:00 y 16:00-21:00 · L=libre · V=vacaciones · B=baja · F=festivo · P=permiso · vacío=no cambiar ese día'
  ws.getCell('A2').font = { italic: true, size: 9, color: { argb: 'FF6E6E73' } }

  const cab = ws.getRow(4)
  cab.getCell(1).value = 'Día'
  lista.forEach((t, i) => (cab.getCell(i + 2).value = cabeceraTrabajador(t)))
  cab.font = { bold: true }
  cab.alignment = { wrapText: true, vertical: 'middle' }
  cab.eachCell((c) => {
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5E7EB' } }
  })

  // Turnos actuales del mes para precargar
  const porTrabDia = new Map<string, Turno>()
  for (const t of lista) {
    const cu = cuadrantes.obtenerOCrear(t.id, anio, mes)
    for (const turno of cuadrantes.turnos(cu.id)) porTrabDia.set(`${t.id}|${turno.fecha}`, turno)
  }

  const mm = String(mes).padStart(2, '0')
  const totalDias = new Date(anio, mes, 0).getDate()
  for (let dia = 1; dia <= totalDias; dia++) {
    const fecha = `${anio}-${mm}-${String(dia).padStart(2, '0')}`
    const dw = diaSemanaIso(fecha)
    const finde = dw === 0 || dw === 6
    const fila = ws.getRow(4 + dia)
    fila.getCell(1).value = `${dia} ${DIAS_SEMANA_CORTO[dw]}`
    fila.getCell(1).font = { bold: true, size: 10 }
    lista.forEach((t, i) => {
      const celda = fila.getCell(i + 2)
      const turno = porTrabDia.get(`${t.id}|${fecha}`)
      celda.value = turno ? textoDeTurno(turno, centroId) : ''
      celda.numFmt = '@'
      celda.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: finde ? 'FFF1F5F9' : 'FFFFF9C4' }
      }
      celda.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
      }
    })
  }

  // Hoja de configuración oculta: identifica centro/mes al importar.
  const cfg = wb.addWorksheet('config')
  cfg.getCell('A1').value = MAGIA
  cfg.getCell('B1').value = empresaId
  cfg.getCell('C1').value = centroId
  cfg.getCell('D1').value = anio
  cfg.getCell('E1').value = mes
  cfg.state = 'veryHidden'

  return Buffer.from((await wb.xlsx.writeBuffer()) as ArrayBuffer)
}

export interface ResumenImportacion {
  centro: string
  anio: number
  mes: number
  turnosAplicados: number
  trabajadoresAfectados: number
  avisos: string[]
}

function comoTexto(v: ExcelJS.CellValue): string {
  if (v == null) return ''
  if (typeof v === 'object' && 'richText' in (v as object)) {
    return (v as ExcelJS.CellRichTextValue).richText.map((r) => r.text).join('')
  }
  if (typeof v === 'object' && 'result' in (v as object)) {
    return String((v as ExcelJS.CellFormulaValue).result ?? '')
  }
  return String(v).trim()
}

function normaliza(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Aplica un cuadrante Excel rellenado. Devuelve un resumen con avisos celda a celda. */
export async function aplicarCuadranteExcel(buf: Buffer): Promise<ResumenImportacion> {
  const wb = new ExcelJS.Workbook()
  try {
    await wb.xlsx.load(buf as unknown as ArrayBuffer)
  } catch {
    throw new Error('El fichero no es un Excel (.xlsx) válido. Sube la plantilla de cuadrante rellenada.')
  }

  const cfg = wb.getWorksheet('config')
  if (!cfg || comoTexto(cfg.getCell('A1').value) !== MAGIA) {
    throw new Error(
      'Este fichero no es una plantilla de cuadrante de la aplicación. Descarga la «Plantilla Excel» del mes, rellénala y súbela.'
    )
  }
  const empresaId = Number(cfg.getCell('B1').value)
  const centroId = Number(cfg.getCell('C1').value)
  const anio = Number(cfg.getCell('D1').value)
  const mes = Number(cfg.getCell('E1').value)
  const centro = centros.obtener(centroId)
  if (!centro || !Number.isInteger(anio) || mes < 1 || mes > 12) {
    throw new Error('La plantilla hace referencia a un centro o mes que ya no existe.')
  }

  const ws = wb.worksheets.find((w) => w.name !== 'config')
  if (!ws) throw new Error('El fichero no tiene hoja de cuadrante')

  // Fila de cabecera: la que tiene «Día» en la primera columna.
  let filaCab = -1
  for (let r = 1; r <= 10; r++) {
    if (normaliza(comoTexto(ws.getRow(r).getCell(1).value)) === 'dia') {
      filaCab = r
      break
    }
  }
  if (filaCab === -1) throw new Error('No se encuentra la fila de cabecera («Día») en la plantilla.')

  // Columnas → trabajadores (por código antes del «·», o por nombre).
  const lista = trabajadores.listar({ empresaId })
  const porCodigo = new Map(lista.filter((t) => t.codigo).map((t) => [t.codigo.trim(), t]))
  const avisos: string[] = []
  const columnas: Array<{ col: number; t: Trabajador }> = []
  const cab = ws.getRow(filaCab)
  for (let col = 2; col <= ws.columnCount; col++) {
    const texto = comoTexto(cab.getCell(col).value)
    if (!texto) continue
    const codigo = texto.includes('·') ? texto.split('·')[0].trim() : ''
    let t = codigo ? porCodigo.get(codigo) : undefined
    if (!t) {
      const n = normaliza(texto.includes('·') ? texto.split('·').slice(1).join('·') : texto)
      t = lista.find((x) => n.includes(normaliza(`${x.apellidos}, ${x.nombre}`)) || n.includes(normaliza(x.apellidos)))
    }
    if (t) columnas.push({ col, t })
    else avisos.push(`Columna «${texto}»: trabajador no reconocido (se ignora)`)
  }
  if (!columnas.length) throw new Error('Ninguna columna de la plantilla corresponde a un trabajador.')

  const mm = String(mes).padStart(2, '0')
  const totalDias = new Date(anio, mes, 0).getDate()
  let turnosAplicados = 0
  const afectados = new Set<number>()

  for (const { col, t } of columnas) {
    const cu = cuadrantes.obtenerOCrear(t.id, anio, mes)
    const actuales = new Map(cuadrantes.turnos(cu.id).map((x) => [x.fecha, x]))
    const cambios: Turno[] = []
    for (let dia = 1; dia <= totalDias; dia++) {
      const filaDia = ws.getRow(filaCab + dia)
      const bruto = comoTexto(filaDia.getCell(col).value)
      const res = parsearCeldaTurno(bruto)
      if (res.tipo === 'vacia') continue
      if (res.tipo === 'error') {
        avisos.push(`Día ${dia}, ${t.apellidos}: ${res.motivo}`)
        continue
      }
      const fecha = `${anio}-${mm}-${String(dia).padStart(2, '0')}`
      const actual = actuales.get(fecha)
      if (!actual) continue
      cambios.push({
        ...actual,
        situacion: res.turno.situacion,
        centro_id: res.turno.situacion === 'trabaja' ? centroId : actual.centro_id,
        entrada1: res.turno.entrada1,
        salida1: res.turno.salida1,
        entrada2: res.turno.entrada2,
        salida2: res.turno.salida2
      })
    }
    if (cambios.length) {
      cuadrantes.guardarTurnos(cambios)
      turnosAplicados += cambios.length
      afectados.add(t.id)
    }
  }

  return {
    centro: centro.nombre,
    anio,
    mes,
    turnosAplicados,
    trabajadoresAfectados: afectados.size,
    avisos
  }
}
