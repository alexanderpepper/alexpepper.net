FROM node:24-alpine AS dev
WORKDIR /home/node/app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 3000 8080
CMD ["npm","run","start:dev"]

FROM dev AS builder
RUN npm run build

FROM node:24-alpine AS prod
WORKDIR /home/node/app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=builder /home/node/app/build ./build
COPY package.json ./
USER node
EXPOSE 3000
CMD ["node","build/index.js"]
