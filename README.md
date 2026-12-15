# Inventory and Order Management System

## Deployed URLs

- Frontend: https://inventorymanagementa.netlify.app/
- Backend API: https://inventory-uxr2.onrender.com

A full-stack inventory and order management application built with React, TypeScript, Express, and MongoDB.

## Features

- JWT authentication with bcrypt password hashing
- Admin and Employee roles
- Product CRUD, SKU uniqueness, category filtering, search, pagination, and low-stock indicators
- Multi-product pending/completed/cancelled orders
- Atomic inventory deductions and stock restoration
- Dashboard metrics and low-stock reporting
- Responsive React dashboard

## Demo Screenshots

### Create Account

![Create account page](docs/screenshots/00-create-account.png)

### Login

![Login page](docs/screenshots/01-login.png)

### Dashboard

![Dashboard](docs/screenshots/02-dashboard.png)

### Products

![Product listing](docs/screenshots/03-products.png)

### Add Product

![Add product form](docs/screenshots/04-add-product.png)

### Edit Product

![Edit product form](docs/screenshots/05-edit-product.png)

### Orders

![Order listing](docs/screenshots/04-orders.png)

### Create Order

![Create order](docs/screenshots/05-create-order.png)

## Project Structure

```text
server/
  src/
    config/          # Environment configuration
    controllers/     # HTTP request and business handlers
    database/        # MongoDB connection and seed logic
    middleware/      # Authentication and error middleware
    routes/          # API route modules
    validators/      # Zod request schemas
    app.ts           # Express application composition
    server.ts        # Process startup and shutdown
client/
  src/
    app/             # Application composition
    components/      # Shared layout components
    features/        # Auth, products, orders, and dashboard pages
    api.ts           # Axios API client
```

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- MongoDB 6 or newer (MongoDB Atlas or a local replica set)

## Setup

1. Copy the environment file:
   ```powershell
   Copy-Item server/.env.example server/.env
   Copy-Item client/.env.example client/.env
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Start MongoDB as a replica set. MongoDB transactions require this. For a local Docker setup:
   ```powershell
   docker run -d --name inventory-mongo -p 27017:27017 mongo:7 --replSet rs0
   docker exec inventory-mongo mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'127.0.0.1:27017'}]})"
   ```
4. Start both applications:
   ```powershell
   npm run dev
   ```
5. Open `http://localhost:5173`.

The API runs at `http://localhost:5000`.

The first server start seeds an administrator from environment variables:

```env
ADMIN_NAME=Admin Name
ADMIN_EMAIL=your-admin@example.com
ADMIN_PASSWORD=your-secure-admin-password
```

Set these values in `server/.env` for local development or in the deployment environment settings. Startup creates the configured Admin when missing and updates the password and role for that email on later starts.

Public registration always creates an `EMPLOYEE` account. Employees can create and cancel orders; only Admin users can confirm pending orders.

For submission, add the actual `ADMIN_EMAIL` and `ADMIN_PASSWORD` values used for the deployed environment to the demo-video description or submission notes.

## API Overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/products` | Authenticated |
| POST/PUT/DELETE | `/api/products` | Admin |
| GET | `/api/orders` | Authenticated |
| POST | `/api/orders` | Authenticated |
| POST | `/api/orders/:id/confirm` | Admin |
| POST | `/api/orders/:id/cancel` | Authenticated |
| GET | `/api/dashboard` | Authenticated |

Send authenticated requests using `Authorization: Bearer <token>`.

## Transaction and Concurrency Behavior

All order creation, confirmation, and cancellation operations use MongoDB multi-document sessions and `withTransaction`. This requires MongoDB Atlas or a local MongoDB replica set; it will not provide transactions on a standalone server.

When an order is created, product quantities are checked inside the transaction and the entire order is rejected if any line is unavailable. No order or order item is committed until every product check passes.

Confirmation rechecks every product and performs conditional stock updates (`stock >= quantity`) before changing the order status. Every deduction and status update shares one transaction, so any failure rolls back the whole operation. Cancellation similarly restores all deducted stock and changes the order status atomically.

This prevents partial inventory updates and makes stock checks and deductions atomic under concurrent confirmations.

## Database

MongoDB is configured through `MONGODB_URI` and `MONGODB_DATABASE`.

## Testing and Building

```powershell
npm test
npm run build
npm start
```

## Render Deployment

Use these service settings:

```text
Build Command: npm ci && npm run build
Start Command: npm start
Root Directory: server
```

Set `MONGODB_URI`, `MONGODB_DATABASE`, `JWT_SECRET`, and `CLIENT_ORIGIN` as Render environment variables. Do not upload or commit `server/.env`.

Configure Render's Health Check Path as `/health`. The endpoint responds with:

```json
{
  "status": "ok",
  "timestamp": "2026-12-15T00:00:00.000Z"
}
```

Import `postman_collection.json` into Postman for example API requests.
