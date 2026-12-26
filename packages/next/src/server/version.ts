import { connection } from 'next/server.js'

/** JSON body served by {@link versionRoute}. */
export interface VersionBody {
  /** The build being served; null when the build does not know its version. */
  version: string | null
}

/**
 * A `GET` handler for `/api/version`: the build being served, which
 * `NewVersionNotice` of `@cbrl/design` compares with the one open in the
 * browser. Pass both the same value, inlined at build time. Never cached: it
 * awaits `connection()` and sends `Cache-Control: no-store`.
 *
 * @example export const GET = versionRoute(process.env.NEXT_PUBLIC_COMMIT_SHA)
 */
export function versionRoute(version: string | null | undefined): () => Promise<Response> {
  const body: VersionBody = { version: version || null }
  return async function GET() {
    await connection()
    return Response.json(body, { headers: { 'Cache-Control': 'no-store' } })
  }
}
