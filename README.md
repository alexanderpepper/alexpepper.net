# AlexPepper.net

SvelteKit 3.6.0 and Svelte 5 with native components, CSS and the Node adapter.
The same application serves the pages and the JSON API. The production image
contains the compiled server and browser assets. Nginx terminates TLS and
passes requests to the api service. The web-root volume remains available
for Certbot HTTP challenges. No PM2 or separate client install is required.

## Local development

Use Node 24 and npm. From the project root run `make install`, then
`make api` and `make ui` in separate terminals. Open http://localhost:8080/a
and http://localhost:3000/api/apps. Both processes run the same SvelteKit
code with isolated build caches. The UI also works alone because its server
loaders share the catalog functions with the endpoints.

For Docker development, run `make build` then `make dev`. The same ports
are published. Edits to src, static and vite.config.js are mounted. Rebuild
after changing dependencies. Stop with Ctrl+C and `docker compose down`.

Run `make test` to build and exercise the compiled server, including all
eight listings and error responses. Run `npm run build` followed by
`npm run start:prod` for a standalone production server on port 3000.

## Deploy to the existing server

1. Keep the existing project directory (/home/alex/alexpepper.net), Compose
   project name and volume names so Docker reuses the certificates and DH
   parameters. Back up the old checkout and preserve dhparam/. Replace the
   old project sources, including nginx-conf/nginx.conf. Remove the obsolete
   Vue client, Express sources, PM2 files and old node_modules.
2. Run `docker compose -f docker-compose.prod.yaml config -q`, then
   `sudo make deploy`. This rebuilds the image and recreates the services.
   Nginx waits for a successful request to /p before starting.
3. Check `docker compose -f docker-compose.prod.yaml ps -a` and
   `curl -fsS https://alexpepper.net/api/apps`. Check /a/i-ching directly
   and reload it. Certbot is a one-shot service and should exit successfully.
4. Use `sudo make stop` to stop production without removing volumes.
   **make destroy deletes named volumes including certificates.** Avoid it
   during upgrades. To roll back, restore the previous source and Nginx
   configuration in the same directory and run its deploy target.

## First installation only

Install Docker Engine, the Compose plugin and Make. Point alexpepper.net and
www.alexpepper.net at the host and allow inbound TCP 80 and 443. Keep the
project in /home/alex/alexpepper.net or adjust the bind path in the production
Compose file and the working directory in ssl-renew.sh. The production file
also publishes port 3000 as before. Restrict external access to that port at
the host or provider firewall so only the proxy supplies forwarded headers.

For a host without certificates, run from the project root:

```sh
mkdir -p dhparam
openssl dhparam -out dhparam/dhparam-2048.pem 2048
mv nginx-conf/nginx.conf nginx-conf/nginx.conf.tls
cp nginx-conf/bootstrap.conf.example nginx-conf/nginx.conf
sudo make deploy
sudo docker compose -f docker-compose.prod.yaml logs certbot
sudo docker compose -f docker-compose.prod.yaml exec webserver ls -la /etc/letsencrypt/live/alexpepper.net
```

After issuance succeeds, run:

```sh
sudo make stop
mv nginx-conf/nginx.conf.tls nginx-conf/nginx.conf
sudo make deploy
```

Existing certificates are reused until renewal is due. Test renewal with
`sudo ./ssl-renew.sh --dry-run`. The existing root crontab entry works:

```cron
0 12 * * * /home/alex/alexpepper.net/ssl-renew.sh >> /var/log/cron.log 2>&1
```

The script reloads Nginx after a successful renewal check and no longer
prunes unrelated Docker images.

## Content and compatibility

- / redirects to /a. App details use /a/[id]. The résumé and policy remain
  at /r and /p. The original standalone /sphere.html is unchanged.
- /api/apps and /api/apps/[id] return JSON. Unknown app IDs return the
  existing 400 JSON response. The old /api/support handler always received
  a missing ID and returned 400. This behavior is retained.
- Edit src/lib/server/apps.json for the catalog and fallback metadata.
  All records remain visible, including the three archived apps. The server
  refreshes metadata in the background on demand, caching successes for an
  hour and retrying failed lookups after five minutes. OFFLINE=1 disables
  Apple lookups. Icons are local in static/icons. Videos and screenshots
  still require their original external hosts and compatible media playback.
- The saved dark theme continues to use localStorage.dark.
