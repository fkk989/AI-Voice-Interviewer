FROM mcr.microsoft.com/devcontainers/typescript-node:1-22-bookworm

# Base tooling shared by workspace and app services.
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    git \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*
