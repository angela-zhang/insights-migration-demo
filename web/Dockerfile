# syntax=docker/dockerfile:1
FROM node:22 AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
# Chainguard Libraries credentials come in as a build secret, never a layer:
# docker build --secret id=npmrc,src=$HOME/.npmrc ./web
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci --omit=dev

FROM node:22-slim
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY server.js ./
COPY public ./public

EXPOSE 3000
ENTRYPOINT ["node"]
CMD ["server.js"]
