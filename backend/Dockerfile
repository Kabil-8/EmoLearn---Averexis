FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package*.json ./
RUN npm ci --only=production

FROM base AS runner
RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nodejs
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN mkdir -p logs && chown -R nodejs:nodejs /app
USER nodejs
EXPOSE 5000
ENV NODE_ENV=production
CMD ["node", "server.js"]
