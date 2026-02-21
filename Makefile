SHELL := /bin/bash

install:
	npm install

dev:
	nodemon --exec npm run dev

test:
	npm test

lint:
	npm run lint

migrate_up:
	npm run migrate up

migrate_down:
	npm run migrate down

seed:
	npm run seed

docker-build:
	npm run docker-build

docker-up:
	npm run docker-up

docker-down:
	npm run docker-down

