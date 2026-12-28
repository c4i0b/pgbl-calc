FROM cgr.dev/chainguard/wolfi-base:latest

RUN apk add --no-cache nodejs npm git bash python3

WORKDIR /work
