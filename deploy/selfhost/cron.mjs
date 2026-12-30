// Invoked by a host timer via docker compose exec; never print the secret.
const routes = new Map([
  ['alerts', '/api/cron/alerts'],
  ['data-retention', '/api/cron/data-retention']
])
const route = routes.get(process.argv[2])
if (!route) throw new Error('Unknown scheduled task')
const secret = process.env.CRON_SECRET
if (!secret) throw new Error('CRON_SECRET is required')
const response = await fetch('http://127.0.0.1:3000' + route, {
  headers: { authorization: 'Bearer ' + secret },
  signal: AbortSignal.timeout(9 * 60 * 1000)
})
if (!response.ok) throw new Error('Cron request failed: HTTP ' + response.status)
console.log('Cron completed: ' + process.argv[2] + ' (HTTP ' + response.status + ')')
