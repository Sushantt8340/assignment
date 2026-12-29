FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-venv \
    ca-certificates \
  && python3 -m venv /opt/semgrep \
  && /opt/semgrep/bin/pip install --no-cache-dir semgrep \
  && rm -rf /var/lib/apt/lists/*

ENV SEMGREP_PATH=/opt/semgrep/bin/semgrep
ENV NODE_ENV=production

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY sql ./sql

EXPOSE 4000

CMD ["node", "src/index.js"]
