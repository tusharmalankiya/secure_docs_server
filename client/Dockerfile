# Build phase
FROM node:20-alpine AS build
WORKDIR /app
# COPY package*.json ./
COPY . .
RUN npm install
RUN npm run build

# Production phase with Nginx
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY default.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
