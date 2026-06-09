# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Prisma on Alpine needs OpenSSL both when generating the client and at runtime.
RUN apk add --no-cache openssl libc6-compat

COPY package*.json ./
COPY prisma ./prisma/
COPY prisma.config.ts ./

RUN npm ci

COPY . .

# Provide a build-time placeholder so prisma config can resolve DATABASE_URL.
# ARG DATABASE_URL="postgresql://postgres:postgres@postgres:5432/travel_memory_map?schema=public"
# ENV DATABASE_URL=$DATABASE_URL

RUN npx prisma generate
RUN npm run build

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Prisma on Alpine needs OpenSSL runtime libraries in the final image.
RUN apk add --no-cache curl openssl libc6-compat

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./

ENV NODE_ENV=production

EXPOSE 3000

# Run migrations then start
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/main"]


