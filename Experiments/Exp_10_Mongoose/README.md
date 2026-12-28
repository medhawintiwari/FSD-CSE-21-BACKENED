# Experiment 10: Modular Express + Mongoose Student API

MVC-structured Student REST API using Express, Mongoose, and dotenv.

## Setup
```bash
npm install
cp .env.example .env
npm start
```

## Endpoints
- `GET /health`
- `GET /students` (supports `?branch=CSE`)
- `GET /students/:id`
- `POST /students`
- `PUT /students/:id`
- `DELETE /students/:id`
