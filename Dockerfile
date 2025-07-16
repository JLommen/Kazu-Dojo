# Stage 1: Build the application
FROM node:20-alpine AS build

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy the entire project
COPY . .

# Build the application
RUN npm run build

# Verify index.html exists
RUN ls -l dist/index.html

# Stage 2: Serve the application using a static file server
FROM node:20-alpine

# Install serve globally
RUN npm install -g serve

# Set working directory
WORKDIR /app

# Copy built dist directory
COPY --from=build /app/dist ./

# Install a startup script with additional checks
RUN echo '#!/bin/sh' > /start.sh && \
    echo 'echo "Starting server on port $PORT"' >> /start.sh && \
    echo 'echo "Contents of current directory:"' >> /start.sh && \
    echo 'ls -l' >> /start.sh && \
    echo 'echo "Checking index.html:"' >> /start.sh && \
    echo 'cat index.html || echo "index.html not found"' >> /start.sh && \
    echo 'PORT=${PORT:-8080}' >> /start.sh && \
    echo 'serve -s . -l tcp://0.0.0.0:$PORT' >> /start.sh && \
    chmod +x /start.sh

# Default to port 8080
EXPOSE 8080

# Use the startup script
CMD ["/start.sh"] 