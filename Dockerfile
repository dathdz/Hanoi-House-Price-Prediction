FROM node:24-slim AS frontend
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Base image
FROM python:3.13-slim

# Docker Set up environment variables
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=off \
    PIP_DISABLE_PIP_VERSION_CHECK=on

# Set up working directory inside Container
WORKDIR /app

# Install system tools if needed
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements 
COPY requirements.txt .

# Install necessary libraries
RUN pip install --upgrade pip && \
    pip install -r requirements.txt

# Copy trained models 
COPY models/ ./models/

# Copy backend API and frontend 
COPY server/ ./server/
COPY --from=frontend /app/client/dist/ ./client/dist/

# Define Container port (FastAPI default port is 8000)
EXPOSE 8000

# Run commands
CMD ["uvicorn", "server.main:app", "--host", "0.0.0.0", "--port", "8000"]
