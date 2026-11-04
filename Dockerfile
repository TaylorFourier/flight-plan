# One image: Fastify serves the API and the built React app on port 3001.
FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/server/package.json apps/server/
COPY apps/web/package.json apps/web/
RUN npm ci

COPY . .
RUN npm run build && npx -w @fp/server prisma generate

ENV NODE_ENV=production \
    DATABASE_URL=file:/data/flight-plan.db \
    HOST=0.0.0.0 \
    PORT=3001
VOLUME /data
EXPOSE 3001
CMD ["sh", "-c", "npx -w @fp/server prisma db push --skip-generate && npm start"]
