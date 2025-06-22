FROM node:20-alpine

WORKDIR /app

# Copy only package files first to cache npm install
COPY package*.json ./

RUN npm install

# Then copy the rest of the source code
COPY . .

# Build the React app
RUN npm run build
