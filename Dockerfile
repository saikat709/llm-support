# Production Dockerfile - multi-stage build
FROM node:20-bullseye-slim AS builder
WORKDIR /app

# Enable corepack and pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy project files and install/build
COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts
RUN pnpm prisma:generate && pnpm build

FROM node:20-bullseye-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy only what's needed to run
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["pnpm", "start"]
