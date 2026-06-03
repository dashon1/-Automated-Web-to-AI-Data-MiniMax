# Knowledge Base Builder — single container: builds the UI and serves UI + API.
FROM node:24-slim

WORKDIR /app
ENV NODE_ENV=production
ENV BUILD_MODE=prod
ENV PORT=3000

# Install deps (incl. dev deps needed for the Vite build).
COPY package.json ./
RUN npm install --no-audit --no-fund

# Build the frontend (skip pnpm-based npm scripts; run Vite directly).
COPY . .
RUN node node_modules/vite/bin/vite.js build

EXPOSE 3000
CMD ["node", "server/index.mjs"]
