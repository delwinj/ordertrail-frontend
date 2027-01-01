FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json vite.config.ts index.html ./
COPY src ./src
RUN npm run build

FROM nginx/nginx-unprivileged:1.30-alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/api.conf /etc/nginx/api.conf
COPY --from=build /app/dist /usr/share/nginx/html
# The image's nginx user, as a number so Kubernetes runAsNonRoot can check it.
USER 101
EXPOSE 8080
