import records from './apps.json' with { type: 'json' }

const apps = records.map(app => ({
  ...app,
  videoUrl: `https://w.alexpepper.us/alexpepper/videos/${app.id}.mov`,
  ...(app.playStoreId && { playStoreUrl: `https://play.google.com/store/apps/details?id=${app.playStoreId}` })
}))

const cache = new Map()

// Serve the last good snapshot immediately and share one refresh per app.
function current(app) {
  const entry = cache.get(app.id) ?? { value: app, expires: 0 }
  if (entry.expires <= Date.now() && process.env.OFFLINE !== '1') {
    entry.expires = Date.now() + 300_000
    cache.set(app.id, entry)
    refresh(app, entry)
  }
  return entry.value
}

async function refresh(app, entry) {
  try {
    const response = await fetch(`https://itunes.apple.com/lookup?id=${app.iTunesId}`, {
      signal: AbortSignal.timeout(5000)
    })
    if (!response.ok) return
    const [data] = (await response.json()).results
    if (!data || String(data.trackId) !== app.iTunesId) return
    entry.value = { ...app, iTunesData: { ...app.iTunesData, ...data } }
    entry.expires = Date.now() + 3_600_000
  } catch (error) {
    console.warn('App Store lookup failed', app.id, error.message)
  }
}

export function getApp(id) {
  const app = apps.find(item => item.id === id)
  return app && current(app)
}

export function allApps() {
  return apps.map(current)
}

export function badRequest() {
  return Response.json({ status: 400, messages: ['Bad Request'] }, { status: 400 })
}
