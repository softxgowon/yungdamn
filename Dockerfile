FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
COPY apps/client/package.json apps/client/package.json
COPY apps/server/package.json apps/server/package.json
RUN npm ci --ignore-scripts
COPY . .
ARG NUXT_PUBLIC_API_URL=http://localhost:8080
ENV NUXT_PUBLIC_API_URL=$NUXT_PUBLIC_API_URL
RUN npm run generate -w apps/client && npm run build -w apps/server

FROM node:22-bookworm-slim AS api
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/server/dist ./dist
COPY --from=build /app/apps/client/public/data ./data
ENV CATALOG_PATH=/app/data/projects.json
EXPOSE 3001
USER node
CMD ["node", "dist/main.js"]

FROM nginx:stable-alpine AS web
COPY infra/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/client/.output/public /usr/share/nginx/html
EXPOSE 80
