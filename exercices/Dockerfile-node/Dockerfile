# Première version
# FROM node:22-slim
# WORKDIR /app
# COPY . .
# RUN npm ci
# CMD ["npm", "start"]

# Deuxieme version
FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["npm", "start"]