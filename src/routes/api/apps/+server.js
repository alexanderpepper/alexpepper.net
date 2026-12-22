import { allApps } from '../../../lib/server/catalog.js'

export function GET() {
  return Response.json(allApps())
}
