# Experiment 11: Dockerized Node.js + MongoDB App

## Run with Docker Compose
```bash
docker compose up --build
```

## Run Standalone Container
```bash
docker build -t exp11-node-mongo .
docker run --rm -p 3011:3011 -e MONGO_URI="mongodb://host.docker.internal:27017/studentDB" exp11-node-mongo
```
