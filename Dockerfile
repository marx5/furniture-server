# ---- Server ----
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
RUN npm install --omit=dev
COPY . .
RUN mkdir -p /app/uploads
EXPOSE 3456
ENV RUN_MIGRATIONS=true
CMD ["node", "src/index.js"]
