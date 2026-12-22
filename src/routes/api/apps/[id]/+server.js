import { getApp, badRequest } from '../../../../lib/server/catalog.js'

export function GET({ params }) {
  const app = getApp(params.id)
  return app ? Response.json(app) : badRequest()
}
