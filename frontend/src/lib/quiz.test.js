import { describe, expect, it } from 'vitest'
import { findCorrectChoice } from './quiz'

const choices = ['Mitochondria', 'Nucleus', 'Ribosome', 'Golgi body']

describe('findCorrectChoice', () => {
  it('returns the answer when it matches a choice exactly', () => {
    expect(findCorrectChoice({ choices, answer: 'Nucleus' })).toBe('Nucleus')
  })

  it('maps letter answers onto choices', () => {
    expect(findCorrectChoice({ choices, answer: 'C' })).toBe('Ribosome')
    expect(findCorrectChoice({ choices, answer: ' b ' })).toBe('Nucleus')
  })

  it('ignores letter prefixes, case and whitespace', () => {
    expect(findCorrectChoice({ choices, answer: 'D) golgi body ' })).toBe('Golgi body')
    expect(findCorrectChoice({ choices, answer: 'MITOCHONDRIA' })).toBe('Mitochondria')
  })

  it('falls back to the first choice when nothing matches', () => {
    expect(findCorrectChoice({ choices, answer: 'Chloroplast' })).toBe('Mitochondria')
  })
})
