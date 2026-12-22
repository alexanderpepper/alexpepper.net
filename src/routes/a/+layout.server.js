import { allApps } from '../../lib/server/catalog.js'

export function load() {
  return { apps: allApps().map(({ id, name }) => ({ id, name })) }
}
