# --- Stage 1: Build React Frontend ---
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# --- Stage 2: Serve Full-Stack App ---
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
# Install only production dependencies (no devDependencies to keep image small)
RUN npm install --only=production
COPY server/ ./server/
COPY --from=builder /app/dist ./dist

# Serve the application
EXPOSE 5176
ENV PORT=5176
CMD ["node", "server/server.js"]
