# syntax=docker/dockerfile:1

FROM node:26-bookworm-slim AS base
WORKDIR /usr/src/app

RUN apt-get update -y \
  && apt-get install -y --no-install-recommends ca-certificates curl openssl tini \
  && curl -fsSL https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem -o /etc/ssl/certs/aws-rds-global-bundle.pem \
  && rm -rf /var/lib/apt/lists/*

FROM base AS deps
ENV DATABASE_URL=postgresql://user:pass@localhost:5432/db

COPY package*.json .npmrc_ ./
RUN --mount=type=secret,id=NPM_TOKEN,required=true \
  export NPM_TOKEN="$(cat /run/secrets/NPM_TOKEN)" \
  && cp .npmrc_ .npmrc && npm ci && rm -f .npmrc

COPY prisma ./prisma
COPY prisma.config.ts ./
RUN ./node_modules/.bin/prisma generate

FROM deps AS build
COPY tsconfig*.json nest-cli.json ./
COPY src ./src
RUN npm run build

FROM build AS prod-deps
RUN npm prune --omit=dev && test -x node_modules/.bin/prisma

FROM base AS runner
ENV NODE_ENV=production
COPY --chown=node:node --from=prod-deps /usr/src/app/node_modules ./node_modules
COPY --chown=node:node --from=build /usr/src/app/dist ./dist
COPY --chown=node:node --from=build /usr/src/app/prisma ./prisma
COPY --chown=node:node --from=build /usr/src/app/prisma.config.ts /usr/src/app/package*.json ./

USER node
EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=5s --start-period=300s --retries=3 \
  CMD curl -fsS -o /dev/null --max-time 4 "http://127.0.0.1:${PORT:-3000}/wolt-delivery/health/live" || exit 1

ENTRYPOINT ["/usr/bin/tini", "--"]

ARG GIT_SHA=""
ENV GIT_SHA=${GIT_SHA}
ARG BUILD_TIME=""
ENV BUILD_TIME=${BUILD_TIME}

CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && exec node dist/main.js"]
