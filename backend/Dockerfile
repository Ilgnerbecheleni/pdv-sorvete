FROM node:20-alpine

WORKDIR /app

# Instalar dependências necessárias para compilar dependências nativas (se necessário)
RUN apk add --no-cache openssl

COPY package*.json ./
COPY prisma ./prisma/

RUN npm install

# Gerar Prisma Client
RUN npx prisma generate

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
