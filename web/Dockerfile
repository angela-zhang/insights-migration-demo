FROM node:22 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM cgr.dev/angela starter org/node:22-slim
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY server.js ./
COPY public ./public

EXPOSE 3000
ENTRYPOINT ["node"]
CMD ["server.js"]
