# SwiftParcel Courier Booking & Tracking System

## MongoDB Setup

1. Install MongoDB locally or create a MongoDB Atlas cluster.
2. In `/backend`, copy `.env.example` to `.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`.
3. Ensure MongoDB is running, then seed the hubs and sample agent from `/backend`:

```powershell
cd backend
node seed.js
```

To create an agent user manually, add or update a `Customer` document in MongoDB and set `role: "agent"`. The agent must also contain `name`, unique lowercase `email`, and a bcrypt-hashed `password`.

## Backend

```powershell
cd backend
npm install
node server.js
# or
npm start
```

## Frontend

```powershell
cd frontend
npm install
npm run dev
npm run build
```

The Vite development server is the frontend environment, and `npm run build` produces the production bundle.

## Richardson Maturity Model

This REST API reaches **Level 2: HTTP Verbs + Status Codes + Resource URIs**. It uses resource-oriented `/api/v1/...` URIs and appropriate methods such as `GET`, `POST`, and `PATCH` with status codes including `200`, `201`, `400`, `403`, and `404`.

It does not implement Level 3 hypermedia controls (HATEOAS), so it is not Level 3.

## Bundle Size Comparison

Run `npm run build` in `/frontend` before and after lazy loading `AgentPanel`, then record the Vite-generated bundle sizes.

| Build | AgentPanel loading | Initial JS size | Lazy chunk size | Total JS size |
|---|---|---:|---:|---:|
| Before lazy loading | Eager | `_ KB` | `N/A` | `_ KB` |
| After lazy loading | Lazy via `React.lazy` | `_ KB` | `_ KB` | `_ KB` |

## Cache Response-Time Table

Send three cache-miss and three cache-hit `GET /api/v1/hubs` requests from Postman, recording the response time shown in Postman.

| Result type | Request 1 | Request 2 | Request 3 | Average |
|---|---:|---:|---:|---:|
| MISS | `_ ms` | `_ ms` | `_ ms` | `_ ms` |
| HIT | `_ ms` | `_ ms` | `_ ms` | `_ ms` |

Interpretation: `_The cache-hit average is lower than the cache-miss average, demonstrating faster hub retrieval from memory._`

## Scaling Analysis

With three backend instances behind a load balancer, `node-cache` is instance-local: a hub update on one instance removes only that instance's cache entry, so other instances may continue returning stale hub data. The in-process `EventEmitter` is also local to one Node.js instance; events emitted on another instance will not reach its listener, and jobs or listeners can be lost if a process crashes or restarts.

Redis should replace `node-cache` for shared, distributed caching, with Redis Pub/Sub or a cache-invalidation mechanism to keep every instance consistent. A persistent broker or queue such as BullMQ/Redis or RabbitMQ should replace in-process background events, providing durable jobs and reliable delivery across instances.

These services should be stateless: persistent state and asynchronous work belong in external systems, while every backend instance remains interchangeable and horizontally scalable.
