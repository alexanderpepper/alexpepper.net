import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'

let server, base
before(async () => {
  Object.assign(process.env, { HOST: '127.0.0.1', PORT: '0', OFFLINE: '1' })
  ;({ server } = await import('../build/index.js'))
  if (!server.listening) await once(server, 'listening')
  base = 'http://127.0.0.1:' + server.address().port
})
after(() => server?.close())

async function get(path, expected = 200) {
  const response = await fetch(base + path, { redirect: 'manual' })
  assert.equal(response.status, expected, path)
  return response
}

test('home redirect and public pages', async () => {
  assert.equal((await get('/', 307)).headers.get('location'), '/a')
  for (const [path, label] of [['/r','University of New Orleans'], ['/p','Privacy Policy'], ['/sphere.html','Sphere Rescue']]) {
    assert.ok((await (await get(path)).text()).includes(label))
  }
})

test('every app has a gallery link, API record, local icon and server-rendered detail', async () => {
  const apps = await (await get('/api/apps')).json()
  assert.equal(apps.length, 8)
  const html = await (await get('/a')).text()
  for (const app of apps) {
    assert.ok(html.includes('/a/' + app.id))
    assert.deepEqual(await (await get('/api/apps/' + app.id)).json(), app)
    const page = await (await get('/a/' + app.id)).text()
    assert.ok(page.includes(app.iTunesData.trackName || app.name))
    assert.ok(page.includes(app.videoUrl))
    const icon = page.match(/src="(\/icons\/[^"]+)"/)[1]
    assert.match((await get(icon)).headers.get('content-type'), /^image\//)
  }
})

test('preserve API bad requests and report missing pages', async () => {
  for (const path of ['/api/apps/missing', '/api/support']) {
    assert.deepEqual(await (await get(path, 400)).json(), { status: 400, messages: ['Bad Request'] })
  }
  await get('/a/missing', 404)
})

test('catalog and detail pages use the compact toolbar and phone-first layout', async () => {
  const list = await (await get('/a')).text()
  assert.match(list, /aria-label="Open navigation"/)
  assert.equal(list.match(/width="180" height="180"/g)?.length, 8)
  const detail = await (await get('/a/all-flags')).text()
  const video = detail.match(/<video[^>]*>/)[0]
  for (const attr of ['autoplay', 'loop', 'playsinline']) assert.ok(video.includes(attr))
  assert.ok(!video.includes('controls'))
  assert.ok(detail.indexOf('<video') < detail.indexOf('width="256"'))
  assert.ok(detail.includes('View screenshots'))
})

test('direct-only pages have no site header or inbound navigation links', async () => {
  for (const path of ['/a', '/a/all-flags', '/p', '/r']) {
    const html = await (await get(path)).text()
    assert.doesNotMatch(html, /href=["']\/[pr]\/?["']/)
    if (path === '/p' || path === '/r') assert.doesNotMatch(html, /<header\b|<nav\b|<footer\b/)
  }
})

test('navigation links Alex Pepper to the catalog and pairs each app with its icon', async () => {
  const apps = await (await get('/api/apps')).json()
  for (const path of ['/a', '/a/all-flags']) {
    const html = await (await get(path)).text()
    const menu = html.match(/<dialog[^>]*aria-label="Navigation"[^>]*>([\s\S]*?)<\/dialog>/)[1]
    const links = [...menu.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    assert.equal(links.length, apps.length + 1)
    assert.equal(links[0][1], '/a')
    assert.match(links[0][2], /Alex Pepper/)
    for (const { id, name } of apps) {
      const content = links.find(link => link[1] === '/a/' + id)[2]
      assert.ok(content.includes('/icons/' + id + '.'))
      assert.ok(content.indexOf('<img') < content.indexOf(name))
    }
  }
})
