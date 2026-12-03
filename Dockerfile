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
# Alpine com o nginx do próprio Alpine: os pacotes da distribuição recebem as
# correções de segurança primeiro (a imagem nginx-unprivileged ficou para trás
# em CVEs críticas do nginx, apontadas pelo Grype no pipeline).
FROM alpine:3.24@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf AS runtime

LABEL org.opencontainers.image.title="Rende Mais" \
      org.opencontainers.image.description="Simulador de renda fixa (SPA estática servida por nginx)" \
      org.opencontainers.image.source="https://github.com/julianotoriani/rende-mais" \
      org.opencontainers.image.licenses="MIT"

# apk upgrade: aplica também as correções publicadas depois da imagem base.
RUN apk upgrade --no-cache \
 && apk add --no-cache nginx \
 && rm -f /etc/nginx/http.d/default.conf \
 && mkdir -p /etc/nginx/snippets

COPY docker/nginx-main.conf /etc/nginx/nginx.conf
COPY docker/nginx.conf /etc/nginx/http.d/rende-mais.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

# Usuário sem privilégios criado pelo pacote do nginx (não é root).
USER nginx
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-e", "/dev/stderr", "-g", "daemon off;"]
