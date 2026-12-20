# Stage 1: build the app
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: serve it together with the speech API
FROM node:22-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/app.js server/server.js ./
COPY --from=build /app/dist ./dist

USER node

# Cloud Run expects port 8080
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://localhost:8080/api/health').then((res) => process.exit(res.ok ? 0 : 1), () => process.exit(1))"

CMD ["node", "server.js"]
