import { error } from '@sveltejs/kit'
import { getApp } from '../../../lib/server/catalog.js'

export function load({ params }) {
  const app = getApp(params.id)
  if (!app) error(404, 'App not found')
  return { app }
}
