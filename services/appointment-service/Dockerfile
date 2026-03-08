FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --production
COPY src ./src
EXPOSE 8082
ENV NODE_ENV=production
CMD ["node", "src/server.js"]

