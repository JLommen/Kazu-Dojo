# Stage 1: Build the application
FROM node:20-alpine AS build

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the entire project
COPY . .

# Build the application
RUN npm run build

# Verify index.html exists
RUN ls -l dist/index.html

# Stage 2: Serve the application using integrated Express server
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy server package files for production dependencies
COPY server/package*.json ./

# Install server dependencies
RUN npm install --omit=dev

# Copy built dist directory and server code
COPY --from=build /app/dist ./dist
COPY server/server.js ./

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs

# Expose port 8080 (Cloud Run requirement)
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:8080/api/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the integrated server
CMD ["node", "server.js"] 