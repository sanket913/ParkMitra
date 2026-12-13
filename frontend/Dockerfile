FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY index.html ./
COPY src ./src
EXPOSE 5173
CMD ["npm", "run", "dev"]
