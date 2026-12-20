FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

ENV VITE_API_URL=/api/afisha
ENV VITE_CDN_URL=/content/afisha

RUN npm run build

FROM alpine:3.22

COPY --from=build /app/dist /dist

CMD ["sh", "-ec", "cp -R /dist/. /output/"]