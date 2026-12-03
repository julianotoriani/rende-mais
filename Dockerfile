# syntax=docker/dockerfile:1

# Imagens base fixadas por digest (o Dependabot propõe as atualizações):
# a mesma tag não pode trocar o conteúdo da imagem por baixo do build.

# ---- Estágio 1: build da SPA --------------------------------------------
FROM node:26-alpine@sha256:0b8e30cad39525bc7475b098af04fae90f37a981945a51bc129288087ec9129f AS build
WORKDIR /app

# Dependências primeiro: a camada fica em cache enquanto o lockfile não mudar.
COPY package.json package-lock.json .npmrc ./
RUN npm ci --no-audit --no-fund

COPY . .
# Commit gravado no version.json e no rodapé (o contexto não leva o .git).
ARG GIT_SHA=docker
ENV GITHUB_SHA=${GIT_SHA}
RUN npm run build

# ---- Estágio 2: runtime (só nginx + arquivos estáticos) -----------------
# nginx-unprivileged roda como usuário não-root (uid 101) na porta 8080.
FROM nginxinc/nginx-unprivileged:1.30-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03 AS runtime

LABEL org.opencontainers.image.title="Rende Mais" \
      org.opencontainers.image.description="Simulador de renda fixa (SPA estática servida por nginx)" \
      org.opencontainers.image.source="https://github.com/julianotoriani/rende-mais" \
      org.opencontainers.image.licenses="MIT"

# A imagem base atrasa em relação às correções do Alpine: aplicamos as
# atualizações de segurança dos pacotes do sistema no próprio build (o Grype,
# no pipeline, reprova CVEs high/critical que já têm correção).
USER root
RUN apk upgrade --no-cache

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
USER 101

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
