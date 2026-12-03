# Deployment & Security Architecture Guide — JobMatch AI

## 1. Security Features Implemented

### A. JWT Authentication, Refresh Token Rotation & Rate Limiting
- **Short-Lived Access Tokens**: Signed via `JWT_SECRET` (`JWT_ACCESS_EXPIRES_IN=15m`, `type: 'access'`) stored in HTTP-Only cookies (`token`, `accessToken`) and returned for API clients.
- **Long-Lived Refresh Tokens with Rotation**: Signed via `JWT_REFRESH_SECRET` (`JWT_REFRESH_EXPIRES_IN=7d`, `type: 'refresh'`), stored as SHA-256 hashes in the MongoDB `refreshtokens` collection (`server/models/RefreshToken.js`) with TTL auto-expiration.
- **Reuse Detection & Revocation**:
  - `POST /api/auth/refresh`: Validates the refresh token, revokes it, and issues a rotated Access + Refresh pair. If an already-revoked token is replayed, all active sessions for that user are revoked immediately.
  - `POST /api/auth/logout`: Revokes the active refresh token and clears cookies.
  - `POST /api/auth/logout-all`: Revokes all active refresh tokens across all user devices.
- **Frontend Silent Refresh**: `client/src/services/api.js` automatically intercepts HTTP `401` responses, triggers a deduplicated `POST /api/auth/refresh`, updates tokens, and retries the original request transparently.
- **Rate Limiting (`server/middleware/rateLimiter.js`)**:
  - `apiLimiter`: 200 req / 15 min across `/api` (skips `/api/health`).
  - `authLimiter`: 25 req / 15 min on `/api/auth/login` and `/api/auth/register`.
  - `refreshLimiter`: 40 req / 15 min on `/api/auth/refresh`.
  - `passwordLimiter`: 10 req / 15 min on `/api/auth/password` and `/api/auth/logout-all`.
  - Express `trust proxy` enabled (`app.set('trust proxy', 1)`) for accurate IP limiting behind Render, Vercel, and Nginx proxies.

### B. Password Hashing Using bcrypt
- Handled in `server/models/User.js` using `bcryptjs` (`pre('save')` hook with `BCRYPT_SALT_ROUNDS=12`).
- `User.matchPassword()` compares plaintext credentials against the stored salted bcrypt hash.
- `passwordChangedAt` invalidates any earlier JWTs immediately upon password change (`PUT /api/auth/password`).

---

## 2. Backend Deployment on Render

Configured via Blueprint [`render.yaml`](render.yaml):

1. Push your repository to GitHub/GitLab.
2. Open [Render Dashboard](https://dashboard.render.com) -> **New +** -> **Blueprint** (or **Web Service** manually):
   - **Root Directory**: `server`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Set the required secret environment variables in Render:
   - `MONGODB_URI`: Your MongoDB Atlas connection string (`mongodb+srv://...`)
   - `CLIENT_URL`: Your deployed Vercel frontend URL (e.g. `https://jobmatch-ai.vercel.app`)
   - `CORS_ORIGINS`: Comma-separated allowed origins (e.g. `https://jobmatch-ai.vercel.app`)
   *(Render auto-generates `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `COOKIE_SECRET` from `render.yaml`)*

---

## 3. Frontend Deployment on Vercel

Configured via [`client/vercel.json`](client/vercel.json):

1. Open [Vercel Dashboard](https://vercel.com) -> **Add New Project** -> Import your repository.
2. Configure Build Settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Set Environment Variables in Vercel:
   - `VITE_API_URL`: `https://<your-render-service>.onrender.com/api`
   - `VITE_SOCKET_URL`: `https://<your-render-service>.onrender.com`
4. Deploy. `client/vercel.json` handles React Router SPA rewrites, security headers, and static bundle caching automatically.

---

## 4. Docker Containerization

Configured via [`docker-compose.yml`](docker-compose.yml), [`server/Dockerfile`](server/Dockerfile), [`client/Dockerfile`](client/Dockerfile), and [`client/nginx.conf`](client/nginx.conf):

- **`mongo`**: Official `mongo:7.0` container with persistent volume `mongo_data`.
- **`backend`**: Node 20 Alpine Express REST API container (port `5000`), non-root `node` user, `/app/uploads` persistent volume, and `/api/health` check.
- **`frontend`**: Multi-stage Vite build served by `nginx:1.27-alpine` (port `3000` mapped to container port `80`), reverse-proxying `/api/`, `/socket.io/`, and `/uploads/` directly to `backend:5000`.

### Docker Commands
```powershell
# Build and start all containers in detached mode
docker compose up -d --build

# Check running container status & health
docker compose ps

# Follow container logs
docker compose logs -f

# Stop and remove containers (preserves volumes)
docker compose down
```

Open **http://localhost:3000** once running.
