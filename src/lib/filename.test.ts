import { describe, it, expect } from 'vitest'
import { slugify } from './filename'

describe('slugify', () => {
  it('quita acentos y pasa a minúsculas con guiones', () => {
    expect(slugify('Torneo Demo Vóley Playa 2026')).toBe('torneo-demo-voley-playa-2026')
  })

  it('conserva los guiones existentes sin duplicarlos', () => {
    expect(slugify('SUB-17')).toBe('sub-17')
    expect(slugify('2x2  Mixto')).toBe('2x2-mixto')
  })

  it('maneja la eñe y otros diacríticos', () => {
    expect(slugify('Peña Veterana')).toBe('pena-veterana')
    expect(slugify('Categoría Única')).toBe('categoria-unica')
  })

  it('recorta y colapsa separadores de los extremos y del centro', () => {
    expect(slugify('  ¡Hola!!  mundo__/  ')).toBe('hola-mundo')
    expect(slugify('A / B · C')).toBe('a-b-c')
  })

  it('usa un valor de reserva cuando no queda nada utilizable', () => {
    expect(slugify('')).toBe('archivo')
    expect(slugify('***')).toBe('archivo')
    expect(slugify('   ', 'torneo')).toBe('torneo')
  })
})
