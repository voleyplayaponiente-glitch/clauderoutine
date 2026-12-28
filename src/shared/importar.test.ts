import { describe, it, expect } from 'vitest'
import { parsearCeldaTurno } from './importar'

describe('parsearCeldaTurno (importación del cuadrante Excel)', () => {
  it('celda vacía → no tocar', () => {
    expect(parsearCeldaTurno('')).toEqual({ tipo: 'vacia' })
    expect(parsearCeldaTurno(null)).toEqual({ tipo: 'vacia' })
    expect(parsearCeldaTurno('   ')).toEqual({ tipo: 'vacia' })
  })

  it('palabras clave de situación', () => {
    expect(parsearCeldaTurno('L')).toMatchObject({ tipo: 'ok', turno: { situacion: 'libre' } })
    expect(parsearCeldaTurno('libre')).toMatchObject({ tipo: 'ok', turno: { situacion: 'libre' } })
    expect(parsearCeldaTurno('V')).toMatchObject({ tipo: 'ok', turno: { situacion: 'vacaciones' } })
    expect(parsearCeldaTurno('Vacaciones')).toMatchObject({ tipo: 'ok', turno: { situacion: 'vacaciones' } })
    expect(parsearCeldaTurno('BAJA')).toMatchObject({ tipo: 'ok', turno: { situacion: 'baja' } })
    expect(parsearCeldaTurno('Festivo')).toMatchObject({ tipo: 'ok', turno: { situacion: 'festivo' } })
    expect(parsearCeldaTurno('p')).toMatchObject({ tipo: 'ok', turno: { situacion: 'permiso' } })
  })

  it('horario simple en varios formatos', () => {
    const esperado = {
      tipo: 'ok',
      turno: { situacion: 'trabaja', entrada1: '10:00', salida1: '16:00', entrada2: null, salida2: null }
    }
    expect(parsearCeldaTurno('10:00-16:00')).toEqual(esperado)
    expect(parsearCeldaTurno('10-16')).toEqual(esperado)
    expect(parsearCeldaTurno('10 a 16')).toEqual(esperado)
    expect(parsearCeldaTurno('10.00-16.00')).toEqual(esperado)
    expect(parsearCeldaTurno(' 10:00 – 16:00 ')).toEqual(esperado)
  })

  it('turno partido con y, / o +', () => {
    const esperado = {
      tipo: 'ok',
      turno: { situacion: 'trabaja', entrada1: '10:00', salida1: '14:00', entrada2: '16:00', salida2: '21:00' }
    }
    expect(parsearCeldaTurno('10:00-14:00 y 16:00-21:00')).toEqual(esperado)
    expect(parsearCeldaTurno('10-14 / 16-21')).toEqual(esperado)
    expect(parsearCeldaTurno('10-14 + 16-21')).toEqual(esperado)
  })

  it('medias horas', () => {
    expect(parsearCeldaTurno('10:30-15:30')).toMatchObject({
      tipo: 'ok',
      turno: { entrada1: '10:30', salida1: '15:30' }
    })
  })

  it('errores con motivo claro', () => {
    expect(parsearCeldaTurno('25-30')).toMatchObject({ tipo: 'error' })
    expect(parsearCeldaTurno('16-10')).toMatchObject({ tipo: 'error' })
    expect(parsearCeldaTurno('xyz')).toMatchObject({ tipo: 'error' })
    expect(parsearCeldaTurno('10-14 y 13-18')).toMatchObject({ tipo: 'error' }) // solapan
    expect(parsearCeldaTurno('8-10 y 12-14 y 16-18')).toMatchObject({ tipo: 'error' }) // 3 tramos
  })
})
