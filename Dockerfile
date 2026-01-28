# --- ESTÁGIO 1: "builder" (Usado para Desenvolvimento e Compilação) ---
FROM node:20-alpine AS builder

WORKDIR /app

# Copia dependências
COPY package*.json ./
COPY tsconfig*.json ./

# Instala TUDO (inclusive devDependencies como @nestjs/cli para o hot reload)
RUN npm ci

# Copia o código fonte
COPY src ./src

# Se for produção, ele roda o build. 
# Se for desenvolvimento (via docker compose), ele para por aqui e usa o comando 'npm run start:dev'
RUN npm run build 

# --- ESTÁGIO 2: "production" (Só roda quando você faz o build final para deploy) ---
FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force
COPY --from=builder /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"] 
