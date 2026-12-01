/**
 * SQLSTATE codes surfaced by the Data API. PostgREST forwards the Postgres
 * error code in `error.code`, so constraint violations are told apart without
 * parsing messages.
 */
export const PG_UNIQUE_VIOLATION = '23505'
export const PG_FOREIGN_KEY_VIOLATION = '23503'
export const PG_CHECK_VIOLATION = '23514'
export const PG_INSUFFICIENT_PRIVILEGE = '42501'

/** Shape shared by `PostgrestError` and the errors of `supabase.rpc()`. */
export type DataApiError = { code: string; message: string }

function hasCode(error: unknown, code: string): error is { code: string } {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === code
}

/**
 * True when `error` is a unique-constraint violation (SQLSTATE 23505), and,
 * when `constraint` is given, of that constraint (named in the Postgres
 * message the Data API forwards).
 */
export function isUniqueViolation(error: unknown, constraint?: string): boolean {
  if (!hasCode(error, PG_UNIQUE_VIOLATION)) return false
  if (constraint === undefined) return true
  return (
    'message' in error &&
    typeof error.message === 'string' &&
    error.message.includes(`"${constraint}"`)
  )
}

/** True when RLS or a missing grant refused the statement (SQLSTATE 42501). */
export function isInsufficientPrivilege(error: unknown): boolean {
  return hasCode(error, PG_INSUFFICIENT_PRIVILEGE)
}
