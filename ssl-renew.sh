#!/usr/bin/env bash
set -eu
cd /home/alex/alexpepper.net/
compose=(/usr/bin/docker compose --ansi never -f docker-compose.prod.yaml)
"${compose[@]}" run --rm certbot renew "$@"
"${compose[@]}" kill -s SIGHUP webserver
