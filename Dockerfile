# syntax=docker/dockerfile:1

FROM node:24.12.0-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

FROM node:24.12.0-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY ./src ./src
COPY ./package.json ./package.json
RUN mkdir -p /app/logs
EXPOSE 5001
CMD ["node", "src/main.js"]
