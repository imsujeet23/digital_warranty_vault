# Digital Warranty Manager

A full-stack web application that allows users to digitally manage product warranties by storing purchase information and automatically calculating warranty expiration dates. The system is implemented as part of a Master’s-level software engineering project and demonstrates modern web application architecture, integration, and testing practices.

# Project Overview

Managing physical warranty cards and paper receipts is inconvenient and error-prone. This project addresses the problem by providing a centralized digital platform where users can store warranty-related information and track warranty validity periods.

The application is implemented using a client–server architecture with a RESTful backend and a modern single-page frontend.

## Features

- User registration and login
- Add warranties with product name, serial number, purchase date, and duration
- Automatic expiry date calculation
- View warranties for the currently logged-in user
- Frontend and backend validation for core inputs

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express, Sequelize
- Database: PostgreSQL
- Auth/security: `bcrypt` password hashing

## Project Structure

```text
digital-warranty-manager/
|- backend/
|  |- src/
|  |  |- config/
|  |  |- controllers/
|  |  |- models/
|  |  |- routes/
|  |  |- app.js
|  |  |- server.js
|  |- package.json
|- frontend/
|  |- src/
|  |- public/
|  |- package.json
|- README.md
```

## Prerequisites

- Node.js 18+
- npm
- PostgreSQL

## Local Setup

### 1. Backend

```bash
cd backend 
npm install
```

Update database credentials in `backend/src/config/db.js`:

```js
const sequelize = new Sequelize("warranty_db", "postgres", "admin", {
  host: "localhost",
  dialect: "postgres",
  logging: false,
});
```

Then start the backend:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on the Vite default URL (usually `http://localhost:5173`).

The frontend proxies `/api` requests to `http://localhost:5000` via `frontend/vite.config.ts`.

## API Overview

Base URL: `http://localhost:5000/api`

### Auth

- `POST /auth/register`
- `POST /auth/login``

### Warranties

- `GET /warranties`
- `POST /warranties`

Warranty endpoints require the `x-user-email` header.  
In the app, this is set automatically from `localStorage.currentUserEmail` after login/register.

### Health Check

- `GET /health` -> confirms backend is running

## Example API Requests

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"user@example.com\",\"password\":\"Password123\"}"
```

```bash
curl -X POST http://localhost:5000/api/warranties \
  -H "Content-Type: application/json" \
  -H "x-user-email: user@example.com" \
  -d "{\"productName\":\"Laptop\",\"serialNumber\":\"ABC12345\",\"purchaseDate\":\"2025-01-10\",\"warrantyMonths\":24}"
```

## Scripts

### Backend (`backend/package.json`)

- `npm run dev` - start with `nodemon`
- `npm start` - start with `node`

### Frontend (`frontend/package.json`)

- `npm run dev` - start Vite dev server
- `npm run build` - production build
- `npm run preview` - preview production build
- `npm run lint` - lint frontend
- `npm run test` - run frontend tests with Vitest

## Current Limitations

- No JWT/session token yet; identity is based on `x-user-email`.
- Database connection values are hardcoded in `backend/src/config/db.js`.
- No receipt upload or reminder notifications yet.

## Future Updates

- Add JWT-based authentication/authorization
- Move DB configuration to environment variables
- Add receipt upload/storage
- Add expiry reminders and notifications