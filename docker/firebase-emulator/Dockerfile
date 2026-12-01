# Offline Firebase Firestore Emulator container (Node.js 22 + Java 21, non-root)
FROM node:22-alpine

RUN apk add --no-cache openjdk21-jre-headless ca-certificates \
  && npm install -g firebase-tools \
  && npm cache clean --force \
  && mkdir -p /app \
  && chown -R node:node /app

WORKDIR /app
USER node

COPY --chown=node:node firebase.json ./firebase.json
RUN firebase setup:emulators:firestore \
  && firebase setup:emulators:ui

EXPOSE 8080 4000

HEALTHCHECK --interval=10s --timeout=5s --start-period=20s --retries=10 \
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1

CMD ["firebase", "emulators:start", "--only", "firestore", "--project", "demo-scheduling"]
