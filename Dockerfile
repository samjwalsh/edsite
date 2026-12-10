# --- Build the static site ---
# The output is static, so build natively and only the nginx layer is per-architecture.
FROM --platform=$BUILDPLATFORM node:24-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
RUN node scripts/preload-headers.mjs preload.conf

# --- Serve it (TLS is handled by Nginx Proxy Manager in front) ---
FROM nginxinc/nginx-unprivileged:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/preload.conf /etc/nginx/conf.d/preload.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
