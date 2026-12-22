PROD = docker compose -f docker-compose.prod.yaml

.PHONY: clean install build api ui dev deploy stop destroy test

clean:
	rm -rf node_modules build .svelte-kit .svelte-kit-api

install:
	npm ci

build:
	docker compose build --no-cache

api:
	npm run start:dev

ui:
	npm run dev

dev:
	docker compose up

test:
	npm test

deploy:
	$(PROD) build --no-cache
	$(PROD) up -d --force-recreate

stop:
	$(PROD) down

destroy:
	$(PROD) down --remove-orphans --volumes
