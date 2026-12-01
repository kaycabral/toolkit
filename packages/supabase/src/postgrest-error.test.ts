import { describe, expect, it } from 'vitest'
import { isInsufficientPrivilege, isUniqueViolation } from './postgrest-error'

describe('Data API error codes', () => {
  it('recognises a unique violation', () => {
    expect(isUniqueViolation({ code: '23505', message: 'duplicate key' })).toBe(true)
    expect(isUniqueViolation({ code: '23503', message: 'fk' })).toBe(false)
  })

  it('recognises an insufficient privilege error', () => {
    expect(isInsufficientPrivilege({ code: '42501', message: 'denied' })).toBe(true)
  })

  it('ignores values that are not errors', () => {
    for (const value of [null, undefined, 'x', 23505, {}, { code: 23505 }]) {
      expect(isUniqueViolation(value)).toBe(false)
    }
  })
})
