FROM node:20-slim

# Install pdftoppm (poppler-utils)
RUN apt-get update && apt-get install -y poppler-utils && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .

EXPOSE 5000
CMD ["node", "server.js"]
