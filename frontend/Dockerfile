# ==========================================
# Etapa 1: Build de React + Vite
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Por defecto vacío para usar rutas relativas (/api/*) proxiadas por Nginx
ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# ==========================================
# Etapa 2: Servidor estático con Nginx Alpine
# ==========================================
FROM nginx:alpine AS production

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
