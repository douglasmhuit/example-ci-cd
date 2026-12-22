# ==========================================
# Etapa 1: Construcción / Instalación (builder)
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev && npm cache clean --force

# ==========================================
# Etapa 2: Imagen final de ejecución (runtime)
# ==========================================
FROM node:20-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copiar solo los artefactos necesarios desde builder
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
COPY src ./src

# Buenas prácticas de seguridad: usar usuario sin privilegios root
USER node

EXPOSE 3000

CMD ["node", "src/server.js"]
