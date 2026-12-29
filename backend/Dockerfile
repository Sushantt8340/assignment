FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    python3-venv \
    ca-certificates \
  && python3 -m venv /opt/semgrep \
  && /opt/semgrep/bin/pip install --no-cache-dir semgrep \
  && /opt/semgrep/bin/semgrep --version \
  && rm -rf /var/lib/apt/lists/*

ENV SEMGREP_PATH=/opt/semgrep/bin/semgrep
ENV SEMGREP_SEND_METRICS=off
ENV NODE_ENV=production
ENV NODE_OPTIONS=--max-old-space-size=384
ENV PORT=3000

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY sql ./sql

EXPOSE 3000

CMD ["npm", "start"]
