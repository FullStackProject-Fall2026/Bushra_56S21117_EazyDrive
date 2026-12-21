FROM node:22-slim

WORKDIR /app

# copy package files first, so Docker can reuse the install step when only the code changes
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

EXPOSE 3003
CMD ["node", "index.js"]