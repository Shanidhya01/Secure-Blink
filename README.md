# Secure Blink Assignment — Express.js Backend

This repository contains the Secure Blink Express.js backend implementing authentication, role-based access control, API key support, input validation, rate limiting, audit logging, and organization/project/user management.

This README consolidates all required information to set up, run, test, and use the API, including environment variables, routes, request/response formats, and deployment notes.

## Project Overview

- Stack: Node.js, Express.js, MongoDB (Mongoose), JSON Web Tokens (JWT)
- Key features:
  - Email/password login, JWT auth, refresh-like token rotation via re-login
  - Role-based access control (Admin, Manager, User)
  - API Key auth middleware for integrations
  - Input validation and centralized error handling
  - Rate limiting per IP and per API key
  - Audit logging of sensitive operations
  - Organization and Project entities
  - User management with role updates

## Repository Structure

```
Backend/
  package.json
  src/
    app.js | app.ts
    server.js | server.ts
    config/db.js
    controllers/
      apiKeyController.js
      authController.js
      orgController.js
      projectController.js
      userController.js
    middleware/
      apiKeyAuth.js
      auth.js
      errorHandler.js
      rateLimiter.js
      role.js
      validate.js
    models/
      ApiKey.js
      AuditLog.js
      Organization.js
      Project.js
      User.js
    routes/
      apiKeyRoutes.js
      authRoutes.js
      index.js
      integrationRoutes.js
      orgRoutes.js
      projectRoutes.js
      userRoutes.js
    utils/
      generateApiKey.js
      logger.js
  Secure Blink.postman_collection.json
```

## Prerequisites

- Node.js 18+ (recommended 20)
- MongoDB instance (Atlas or local)
- npm or yarn

## Environment Variables

Create a `.env` file in `Backend/` using the template below. Do not commit secrets.

```
PORT=4000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>/<db>?retryWrites=true&w=majority
JWT_SECRET=replace-with-secure-random-string
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://your-frontend-domain.vercel.app
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
LOG_LEVEL=info
```

## Installation

```
cd Backend
npm install
```

## Running Locally

```
npm run dev    # with nodemon (if configured)
# or
npm start      # plain node
```

Server listens on `http://localhost:${PORT}` and exposes API under `/api`.

## Database

- Connection configured in `src/config/db.js`
- Mongoose models live under `src/models/*`

## Authentication

- Login via email/password returns a JWT.
- Include JWT in `Authorization: Bearer <token>` header for protected routes.
- Roles: Admin, Manager, User. Middleware `auth.js` and `role.js` enforce access.

### API Key Auth

- Generate API Keys via `POST /api/keys` (Admin/Manager).
- Use header `x-api-key: <key>` on integration routes guarded by `apiKeyAuth.js`.

## Validation and Error Handling

- `middleware/validate.js` validates request bodies (Joi/Zod/Yup depending on implementation).
- `middleware/errorHandler.js` returns normalized error responses.

## Rate Limiting

- `middleware/rateLimiter.js` applies per-IP and/or per-key limits.
- Configure limits via env (`RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`).

## Logging and Audit

- `utils/logger.js` provides structured logs.
- `models/AuditLog.js` captures create/update/delete actions on sensitive resources.

## CORS

- Configured to allow `CORS_ORIGIN`.
- Adjust for multiple origins if necessary.

## API Reference

Base URL: `http://localhost:4000/api` (local) or your deployed URL.

### Auth

- POST `/api/auth/register`

  - Body: `{ name, email, password, role }`
  - Admin can create users; self-register may be restricted.
  - Returns: created user summary.
- POST `/api/auth/login`

  - Body: `{ email, password }`
  - Returns: `{ token, user }`

### Users

- GET `/api/users` [Admin]

  - Query: pagination filters
  - Returns: list of users
- GET `/api/users/:id` [Admin/Manager]

  - Returns: user detail
- PATCH `/api/users/:id/role` [Admin]

  - Body: `{ role }`
  - Returns: updated user

### Organizations

- POST `/api/orgs` [Admin/Manager]

  - Body: `{ name, description }`
  - Returns: created organization
- GET `/api/orgs`

  - Returns: list of organizations
- GET `/api/orgs/:id`

  - Returns: organization detail
- PATCH `/api/orgs/:id` [Admin/Manager]

  - Body: partial updates
  - Returns: updated organization
- DELETE `/api/orgs/:id` [Admin]

### Projects

- POST `/api/projects` [Admin/Manager]

  - Body: `{ name, orgId, description }`
  - Returns: created project
- GET `/api/projects`

  - Returns: list of projects
- GET `/api/projects/:id`

  - Returns: project detail
- PATCH `/api/projects/:id` [Admin/Manager]
- DELETE `/api/projects/:id` [Admin]

### API Keys

- POST `/api/keys` [Admin/Manager]

  - Body: `{ projectId, description }`
  - Returns: `{ apiKey, id }`
- GET `/api/keys` [Admin/Manager]

  - Returns: list of keys for org/project scope
- DELETE `/api/keys/:id` [Admin/Manager]

### Integrations (API Key Protected)

- Example: `GET /api/integrations/projects/:id/summary`
  - Headers: `x-api-key: <key>`
  - Returns: usage or summary data

## Request/Response Conventions

- Content-Type: `application/json`
- Standard response shape:

```
{
  "success": true,
  "data": {...},
  "error": null
}
```

- Errors:

```
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "<human-readable>",
    "details": { ...optional }
  }
}
```

## Testing

- Add Jest or supertest-based tests under `Backend/tests` (if present).
- Example commands:

```
npm test
npm run test:watch
```

## Postman Collection

- Import `Secure Blink.postman_collection.json` to test endpoints quickly.
- Update the `{{base_url}}` variable to your local or deployed URL.

## Security Notes

- Use strong, rotating secrets for `JWT_SECRET`.
- Validate all inputs rigorously.
- Limit data returned from sensitive endpoints.
- Apply role checks consistently.

## Troubleshooting

- 404 on deployed backend: ensure `/api` entry exists and Express app is exported without calling `listen` in app module.
- CORS errors: verify `CORS_ORIGIN` and that frontend origin matches deployed domain.
- Auth failures: check JWT expiration and clock skew; verify `Authorization` header.

## License

Proprietary. Do not copy or redistribute without permission.
