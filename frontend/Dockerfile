FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package*.json ./

RUN --mount=type=cache,target=/root/.npm npm ci --prefer-offline --no-audit --no-fund --maxsockets=5 --fetch-retries=4 --fetch-retry-mintimeout=3000 --fetch-retry-maxtimeout=20000

COPY . .

ENV VITE_API_URL=/api/afisha
ENV VITE_CDN_URL=/content/afisha

RUN npm run build

FROM alpine:3.22

COPY --from=build /app/dist /dist

CMD ["sh", "-ec", "cp -R /dist/. /output/"]