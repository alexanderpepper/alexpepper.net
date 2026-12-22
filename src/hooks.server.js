export async function handle({ event, resolve }) {
  if (!import.meta.env.DEV || !event.url.pathname.startsWith('/api/')) return resolve(event)
  const response = event.request.method === 'OPTIONS' ? new Response(null, { status: 204 }) : await resolve(event)
  response.headers.set('Access-Control-Allow-Origin', 'http://localhost:8080')
  response.headers.set('Access-Control-Allow-Headers', 'Authorization, Origin, Content-Type, Accept')
  response.headers.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
  return response
}
