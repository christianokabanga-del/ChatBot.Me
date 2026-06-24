# Backend Engineer — Full Specification

---

## 1. Backend Architecture

### Description
Design and implement the entire backend service layer for the ChatBot application using Node.js, Express, TypeScript, and MongoDB (Mongoose). The architecture follows a modular layered pattern: Routes → Controllers → Services → Models, with shared Middleware and Utilities cross-cutting all layers.

### Deliverables
- `src/` folder structure with clear separation of concerns
- `src/server.ts` — entry point that bootstraps Express, connects to MongoDB, attaches middleware, and starts HTTP + Socket.IO servers
- `src/config/` — environment-based configuration loader (db URI, JWT secret, Cloudinary keys, etc.)
- `src/models/` — Mongoose schemas (User, Message, Conversation, Group, Notification)
- `src/controllers/` — request handling, input extraction, response formatting, delegation to services
- `src/services/` — business logic for auth, user management, messaging, media, notifications
- `src/middleware/` — auth guard, rate limiter, validation, error handler, upload handler
- `src/utils/` — helpers (token generation, password hashing, API response builder, async wrapper)
- `src/routes/` — route definitions mapped to controllers
- `src/socket/` — Socket.IO event handlers and room management
- `src/types/` — TypeScript type definitions and interfaces
- `src/__tests__/` — test files mirroring src structure

### Folder Structure (proposed)
```
src/
├── server.ts
├── app.ts
├── config/
│   ├── index.ts
│   ├── db.ts
│   └── env.ts
├── models/
│   ├── User.ts
│   ├── Message.ts
│   ├── Conversation.ts
│   ├── Group.ts
│   └── Notification.ts
├── controllers/
│   ├── auth.controller.ts
│   ├── user.controller.ts
│   ├── message.controller.ts
│   ├── conversation.controller.ts
│   ├── media.controller.ts
│   └── notification.controller.ts
├── services/
│   ├── auth.service.ts
│   ├── user.service.ts
│   ├── message.service.ts
│   ├── conversation.service.ts
│   ├── media.service.ts
│   └── notification.service.ts
├── middleware/
│   ├── auth.middleware.ts
│   ├── rateLimiter.middleware.ts
│   ├── validate.middleware.ts
│   ├── errorHandler.middleware.ts
│   ├── upload.middleware.ts
│   └── cors.middleware.ts
├── routes/
│   ├── auth.routes.ts
│   ├── user.routes.ts
│   ├── message.routes.ts
│   ├── media.routes.ts
│   └── notification.routes.ts
├── socket/
│   ├── index.ts
│   ├── auth.socket.ts
│   ├── message.socket.ts
│   ├── typing.socket.ts
│   └── presence.socket.ts
├── utils/
│   ├── ApiResponse.ts
│   ├── asyncHandler.ts
│   ├── generateToken.ts
│   ├── hashPassword.ts
│   ├── AppError.ts
│   └── validators.ts
├── types/
│   ├── express.d.ts
│   ├── socket.d.ts
│   └── models.d.ts
└── __tests__/
    ├── unit/
    ├── api/
    └── integration/
```

### GitHub Issue Title
`[BE] Set up backend project structure, Express server, and configuration`

### Branch Name
`be/backend-architecture`

### Definition of Done
- Node.js + Express + TypeScript project initialised with `package.json` and `tsconfig.json`
- `src/` directory created with all subdirectories listed above
- Express app boots successfully on a configurable port
- MongoDB connection established via Mongoose with retry logic
- Environment variables loaded from `.env` via `dotenv`
- Global error-handling middleware implemented
- `ApiResponse` utility class and `asyncHandler` wrapper created
- `npm run dev` starts the server in watch mode (`ts-node-dev`)
- `npm run build` compiles TypeScript to `dist/`
- ESLint + Prettier configured and passing

---

## 2. Database Design

### Description
Design and implement MongoDB schemas using Mongoose for the five core data entities: Users, Messages, Conversations, Groups, and Notifications. Each schema includes validation, indexing, timestamps, and proper referencing.

### Deliverables

#### User Schema (`src/models/User.ts`)
```
{
  username:        String, required, unique, 3-30 chars, alphanumeric + underscore
  email:           String, required, unique, lowercase, validated format
  password:        String, required (select: false), bcrypt hash
  displayName:     String, default: username
  avatar:          String, default: null (Cloudinary URL)
  bio:             String, max 200 chars
  isVerified:      Boolean, default: false
  isOnline:        Boolean, default: false
  lastSeen:        Date, default: Date.now
  status:          Enum ['online', 'offline', 'away', 'busy'], default 'offline'
  settings: {
    theme:         Enum ['light', 'dark', 'system'], default 'system'
    notifications: Boolean, default true
    soundEnabled:  Boolean, default true
  }
  blockedUsers:    [ObjectId ref 'User']
  refreshToken:    String, select: false
  passwordResetToken:  String, select: false
  passwordResetExpires: Date, select: false
  emailVerificationToken: String, select: false
}
Indexes: username (unique), email (unique), blockedUsers
Timestamps: true
```

#### Message Schema (`src/models/Message.ts`)
```
{
  conversation:    ObjectId ref 'Conversation', required, indexed
  sender:          ObjectId ref 'User', required, indexed
  content:         String, default: '' (null if media only)
  messageType:     Enum ['text', 'image', 'video', 'audio', 'file', 'system'], default 'text'
  mediaUrl:        String, default: null
  mediaPublicId:   String, default: null (Cloudinary public_id for deletion)
  edited:          Boolean, default: false
  deletedForEveryone: Boolean, default: false
  deletedForSender:   Boolean, default: false
  readBy:          [{ userId: ObjectId ref 'User', readAt: Date }]
  replyTo:         ObjectId ref 'Message', default: null
}
Indexes: { conversation, createdAt } (compound), sender, readBy.userId
Timestamps: true
```

#### Conversation Schema (`src/models/Conversation.ts`)
```
{
  participants:    [ObjectId ref 'User'], required, validate min 2, max (group limit)
  isGroup:         Boolean, default false
  group:           ObjectId ref 'Group', default null
  lastMessage: {
    content:       String
    sender:        ObjectId ref 'User'
    sentAt:        Date
  }
  unreadCount:     [{ userId: ObjectId ref 'User', count: Number, default: 0 }]
}
Indexes: participants (compound)
Timestamps: true
```

#### Group Schema (`src/models/Group.ts`)
```
{
  name:            String, required, max 100 chars
  description:     String, max 500 chars
  avatar:          String, default: null (Cloudinary URL)
  owner:           ObjectId ref 'User', required
  admins:          [ObjectId ref 'User']
  members:         [{
    user:          ObjectId ref 'User'
    role:          Enum ['owner', 'admin', 'member'], default 'member'
    joinedAt:      Date, default: Date.now
  }]
  inviteLink:      String, unique, sparse
  isPublic:        Boolean, default false
}
Indexes: name (text for search), inviteLink (unique sparse)
Timestamps: true
```

#### Notification Schema (`src/models/Notification.ts`)
```
{
  recipient:       ObjectId ref 'User', required, indexed
  type:            Enum ['message', 'group_invite', 'friend_request', 'call', 'system']
  title:           String, required
  body:            String, required
  data:            Map of Mixed (payload, e.g., conversationId, messageId, groupId)
  isRead:          Boolean, default false
  readAt:          Date, default: null
}
Indexes: { recipient, createdAt } (compound), { recipient, isRead } (compound)
Timestamps: true
```

### GitHub Issue Title
`[BE] Design and implement MongoDB schemas for all entities`

### Branch Name
`be/database-design`

### Definition of Done
- All five Mongoose schemas defined in `src/models/` with full validation
- Proper indexes created for query performance
- TypeScript interfaces exported for each model
- Schemas registered in Mongoose and verified via `model.updateIndexes()`
- Seed script creates sample documents for development
- A `npm run seed` command populates the database with test data

---

## 3. Authentication Backend

### Description
Implement a complete authentication system: user registration with email verification, login with JWT access + refresh tokens, password hashing with bcrypt, token rotation, password reset flow, and middleware to protect routes.

### Deliverables

#### Registration API
- `POST /api/auth/register`
- Body: `{ username, email, password }`
- Validate input (email format, password strength ≥ 8 chars, username uniqueness)
- Hash password with bcrypt (salt rounds = 12)
- Generate email verification token (crypto.randomBytes)
- Send verification email (Nodemailer / SendGrid)
- Return `201` with user data (no password) + message to verify email

#### Login API
- `POST /api/auth/login`
- Body: `{ email, password }`
- Find user by email (select +password)
- Compare password with bcrypt
- Generate access token (JWT, 15m expiry)
- Generate refresh token (JWT, 7d expiry)
- Store hashed refresh token in DB
- Set refresh token in httpOnly cookie
- Return `200` with `{ user, accessToken }`

#### JWT Generation (`src/utils/generateToken.ts`)
- `generateAccessToken(payload)` — signs `{ userId, email }` with `JWT_SECRET`, expires in `ACCESS_TOKEN_EXPIRY` (15m)
- `generateRefreshToken(payload)` — signs `{ userId }` with `REFRESH_SECRET`, expires in `REFRESH_TOKEN_EXPIRY` (7d)

#### Password Hashing (`src/utils/hashPassword.ts`)
- `hashPassword(plain)` — bcrypt.hash with salt 12
- `comparePassword(plain, hash)` — bcrypt.compare

#### Refresh Token Rotation
- `POST /api/auth/refresh`
- Read refresh token from cookie (or body)
- Verify JWT signature
- Compare against stored hash in DB
- Issue new access + refresh token pair
- Invalidate old refresh token (store new hash)

#### Logout
- `POST /api/auth/logout`
- Clear refresh token from DB
- Clear httpOnly cookie
- Return `200`

#### Email Verification
- `POST /api/auth/verify-email`
- Body: `{ token }`
- Find user by token, check expiry (24h)
- Mark `isVerified = true`, clear token fields
- Return `200` with success message
- Resend: `POST /api/auth/resend-verification`

#### Password Reset
- `POST /api/auth/forgot-password`
- Body: `{ email }`
- Generate reset token (crypto.randomBytes), hash it, store with 1h expiry
- Send email with reset link (containing raw token)
- Always return `200` (don't reveal whether email exists)
- `POST /api/auth/reset-password`
- Body: `{ token, newPassword }`
- Verify token hash match + not expired
- Update password, clear reset fields, invalidate all refresh tokens

### GitHub Issue Title
`[BE] Implement complete authentication system with JWT, email verification, and password reset`

### Branch Name
`be/auth-system`

### Definition of Done
- All endpoints listed above are implemented and return correct status codes
- Password is never returned in any response (select: false respected)
- Refresh token rotation prevents replay attacks
- Email verification token expires after 24h
- Password reset token expires after 1h
- Auth middleware (`protect`) rejects requests without valid Bearer token
- Auth middleware attaches `req.user` with user document
- Login rate limited to 5 attempts per IP per 15 minutes
- All responses use the `ApiResponse` utility for consistent format

---

## 4. User Management APIs

### Description
Implement CRUD and utility endpoints for user profile management, user search, settings preferences, and user blocking.

### Deliverables

#### Update Profile
- `PUT /api/users/me`
- Auth required
- Body: `{ displayName?, bio?, avatar? }` (avatar processed by media service)
- Returns updated user (re-fetched after save)

#### Get Current User
- `GET /api/users/me`
- Auth required
- Returns full user document (populated settings)

#### Get User by ID
- `GET /api/users/:userId`
- Auth required
- Returns public profile fields only (no email, settings, blocked list)

#### Search Users
- `GET /api/users/search?q=keyword&limit=20&page=1`
- Auth required
- Searches by username and displayName (case-insensitive regex or text index)
- Excludes blocked users and users who blocked requester
- Returns paginated results: `{ users, totalPages, currentPage, totalCount }`

#### Update Settings
- `PATCH /api/users/me/settings`
- Auth required
- Body: `{ theme?, notifications?, soundEnabled? }`
- Merges with existing settings, returns updated user

#### Block User
- `POST /api/users/block/:userId`
- Auth required
- Adds `:userId` to `blockedUsers` array (idempotent)
- Removes any existing conversation between the two users
- Returns `{ message: 'User blocked' }`

#### Unblock User
- `DELETE /api/users/block/:userId`
- Auth required
- Removes `:userId` from `blockedUsers` array
- Returns `{ message: 'User unblocked' }`

#### Get Blocked Users
- `GET /api/users/me/blocked`
- Auth required
- Returns paginated list of blocked user profiles

#### Delete Account
- `DELETE /api/users/me`
- Auth required, body must include `{ password }` for confirmation
- Deletes user, all messages, all conversations, removes from groups
- Returns `204`

### GitHub Issue Title
`[BE] Implement user management APIs — profile, search, settings, block`

### Branch Name
`be/user-management`

### Definition of Done
- All endpoints implemented with proper validation
- Blocking/unblocking is idempotent (no duplicate entries, no error on re-block)
- Search is case-insensitive and supports pagination
- Delete account is a soft-delete or cascading hard delete as specified
- Blocked users cannot message each other (checked at controller/service level)
- All endpoints return consistent `ApiResponse` format
- Postman collection or route test file verifies each endpoint

---

## 5. Messaging APIs

### Description
Implement core messaging CRUD operations: send, edit, delete messages, fetch conversations with pagination, and fetch messages within a conversation.

### Deliverables

#### Send Message
- `POST /api/conversations/:conversationId/messages`
- Auth required
- Body: `{ content?, messageType?, mediaUrl?, mediaPublicId?, replyTo? }`
- If conversation is a DM, verify sender is a participant
- If conversation doesn't exist, create one (for first message between two users)
- Create message document, update `conversation.lastMessage`
- Emit Socket.IO event `message:new` to conversation room
- Return `201` with created message

#### Edit Message
- `PUT /api/conversations/:conversationId/messages/:messageId`
- Auth required
- Body: `{ content }`
- Only the sender can edit
- Set `edited = true`
- Emit `message:edited` to conversation room
- Return updated message

#### Delete Message
- `DELETE /api/conversations/:conversationId/messages/:messageId`
- Auth required
- Query: `mode = 'everyone' | 'sender'`
- `'sender'`: set `deletedForSender = true`
- `'everyone'`: only sender within 1 hour of sending can delete for everyone
- Soft delete: content becomes `null`, media remains for other participants
- Emit `message:deleted` with `{ messageId, conversationId }`

#### Fetch Conversations
- `GET /api/conversations?page=1&limit=20`
- Auth required
- Returns conversations sorted by `lastMessage.sentAt` descending
- Populates last message, participant details (avatar, username, online status)
- Includes unread count for the requesting user

#### Create or Get DM Conversation
- `POST /api/conversations/dm`
- Auth required
- Body: `{ recipientId }`
- Checks if DM conversation already exists between the two users
- If not, creates new conversation with participants
- Returns conversation

#### Fetch Messages
- `GET /api/conversations/:conversationId/messages?page=1&limit=50&before=messageId`
- Auth required
- Verify user is participant
- Cursor-based pagination (`before` = message ID for older messages)
- Returns messages sorted by `createdAt` descending (or ascending after client sort)
- Excludes messages where `deletedForSender = true` for requesting user

#### Mark Messages as Read
- `POST /api/conversations/:conversationId/read`
- Auth required
- Adds `{ userId, readAt }` to all unread messages' `readBy` array
- Resets `unreadCount` for user in conversation
- Emit `message:read` to conversation room with `{ userId, conversationId, lastReadMessageId }`

### GitHub Issue Title
`[BE] Implement messaging APIs — send, edit, delete, fetch conversations and messages`

### Branch Name
`be/messaging-apis`

### Definition of Done
- All endpoints implemented
- Message sender cannot send to blocked users (checked before send)
- Cursor-based pagination works correctly for message history
- Unread counts update properly when messages are sent and read
- Soft delete preserves message for other participants
- Socket.IO events fire for new, edited, deleted, and read messages
- Deletion time window (1 hour for everyone) enforced server-side

---

## 6. Real-Time Communication

### Description
Implement real-time bi-directional communication using Socket.IO. Handle authentication handshake, message delivery, typing indicators, online presence, and read receipts.

### Deliverables

#### Socket.IO Setup (`src/socket/index.ts`)
- Initialize Socket.IO server attached to the HTTP server
- Configure CORS to match Express CORS settings
- Authentication middleware on connection — verify JWT from `auth.token` handshake
- Extract `userId` from token, attach to `socket.data`
- Update user `isOnline = true` on connect, `isOnline = false` on disconnect
- Update `lastSeen` on disconnect

#### Message Events
| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `message:new` | Server → Room | `{ message }` | New message to conversation room |
| `message:edited` | Server → Room | `{ messageId, content, editedAt }` | Message updated |
| `message:deleted` | Server → Room | `{ messageId, conversationId }` | Message deleted |
| `message:read` | Server → Room | `{ userId, conversationId, lastReadMessageId }` | Messages read up to this point |

#### Typing Events
| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `typing:start` | Client → Server → Room | `{ conversationId, userId }` | User started typing |
| `typing:stop` | Client → Server → Room | `{ conversationId, userId }` | User stopped typing |
| Server receives from client, broadcasts to conversation room excluding sender | | | |

Throttle: server ignores `typing:start` if received within 2s of last from same user.

#### Online Users / Presence
| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `user:online` | Server → Friends/Shared Conversations | `{ userId }` | User connected |
| `user:offline` | Server → Friends/Shared Conversations | `{ userId, lastSeen }` | User disconnected |
| `presence:get` | Client → Server → Client | `{ userIds: string[] }` → `{ statuses: [{ userId, isOnline, lastSeen }] }` | Batch check |

#### Room Management
- On connect: user joins rooms for all their conversation IDs
- On new conversation created: both participants join the room
- On disconnect: leave all rooms
- Room naming convention: `conversation:<conversationId>`

#### Read Receipts
- On `POST .../read`, emit `message:read` to conversation room
- Receiving clients mark messages as read in local state

### GitHub Issue Title
`[BE] Implement Socket.IO real-time communication — messaging, typing, presence, read receipts`

### Branch Name
`be/realtime-communication`

### Definition of Done
- Socket.IO server initialises and accepts authenticated connections
- JWT verification on handshake rejects invalid tokens
- `message:new` delivered to all conversation participants within 500ms
- Typing indicators broadcast with 2s throttle
- Online/offline presence updates broadcast to relevant conversations
- Read receipts broadcast to conversation room
- Disconnect updates `lastSeen` in DB
- Socket.IO adapter configured for horizontal scaling (Redis adapter)

---

## 7. Media Services

### Description
Integrate Cloudinary for image, video, and file uploads. Implement upload endpoints with multer middleware, media validation, and cleanup on message deletion.

### Deliverables

#### Cloudinary Configuration
- Account: configured via `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Upload preset for unsigned uploads (or signed server-side uploads)
- Folder structure: `chatbot/users/avatars/`, `chatbot/messages/images/`, `chatbot/messages/files/`, `chatbot/groups/avatars/`

#### Upload Endpoints
- `POST /api/media/upload`
- Auth required
- `multipart/form-data` with field `file`
- Supported types: images (jpg, png, gif, webp), videos (mp4, mov, webm), audio (mp3, wav, ogg), documents (pdf, doc, txt, zip) — max 25MB
- Uploads to Cloudinary with appropriate folder based on file type
- Returns `{ url, publicId, format, bytes, width?, height?, duration? }`

- `POST /api/media/upload/avatar`
- Auth required
- Same as above but restricted to images only, max 2MB, crops to 400x400
- Updates user's `avatar` field

- `POST /api/media/upload/group-avatar`
- Auth required (must be group admin)
- Same as avatar but saves to group's `avatar` field

#### Media Validation (`src/middleware/upload.middleware.ts`)
- File size limits per type
- MIME type whitelist
- Virus scanning placeholder (or integration with ClamAV)
- Max file count = 1 per request

#### Cleanup
- `DELETE /api/media/:publicId`
- Auth required
- Deletes asset from Cloudinary
- Verifies ownership (user owns the message containing the media)
- Returns `{ message: 'Media deleted' }`
- Automatic cleanup: when a message with media is deleted for everyone, also delete from Cloudinary

### GitHub Issue Title
`[BE] Implement media upload service with Cloudinary integration`

### Branch Name
`be/media-service`

### Definition of Done
- Multer middleware configured with memory storage
- Cloudinary SDK configured and working
- Image upload endpoint returns URL + publicId
- Avatar upload crops/resizes to 400x400
- File type and size validation rejects invalid uploads with 400
- Cleanup endpoint deletes from Cloudinary
- Message deletion for everyone triggers Cloudinary cleanup
- Error handling for Cloudinary API failures (timeout, rate limit)

---

## 8. Security

### Description
Implement comprehensive security measures: rate limiting per endpoint, input validation with Zod/Joi, CORS configuration, Helmet HTTP headers, and an authentication middleware that guards all protected routes.

### Deliverables

#### Rate Limiting (`src/middleware/rateLimiter.middleware.ts`)
- Global limiter: 100 requests per 15 minutes per IP (express-rate-limit)
- Auth endpoints: 10 requests per 15 minutes per IP
- Message sending: 30 requests per minute per user
- File upload: 10 requests per 15 minutes per user
- Use an external store (Redis) for production, memory store for dev

#### Input Validation (`src/utils/validators.ts`)
- Zod schemas for every request body / query / params
- `validate(schema)` middleware that returns 422 with detailed errors on failure
- Specific schemas:
  - `registerSchema` — email, password (min 8, 1 upper, 1 lower, 1 number), username (3-30, alphanumeric + underscore)
  - `loginSchema` — email, password required
  - `messageSchema` — content max 5000 chars, at least content or mediaUrl required
  - `settingsSchema` — optional booleans, theme enum
  - `searchSchema` — q required, page/limit numbers
  - `updateProfileSchema` — optional strings with max lengths

#### CORS (`src/middleware/cors.middleware.ts`)
- Whitelist: `CORS_ORIGIN` environment variable (multiple origins via comma-separated)
- Methods: GET, POST, PUT, PATCH, DELETE
- Credentials: true (for httpOnly cookies)
- Allowed headers: Content-Type, Authorization

#### Helmet
- `helmet()` with default configuration
- `contentSecurityPolicy` disabled if frontend uses inline styles/scripts
- `crossOriginResourcePolicy` set to `same-origin`

#### Authentication Middleware (`src/middleware/auth.middleware.ts`)
- `protect` — extracts Bearer token from Authorization header, verifies JWT, attaches `req.user`
- `optionalAuth` — same but doesn't reject if no token (for public-but-personalized endpoints)
- `restrictTo(...roles)` — checks user role for admin endpoints

#### Additional Security Measures
- `express-mongo-sanitize` — prevents NoSQL injection
- `hpp` — HTTP parameter pollution protection
- `cookie-parser` with `signed: true` for secure cookies
- `crypto` for token generation (not Math.random)
- All passwords hashed with bcrypt (salt rounds 12)
- `password` field has `select: false` in schema
- Rate limit headers (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`) returned on all responses

### GitHub Issue Title
`[BE] Implement security — rate limiting, validation, CORS, Helmet, auth middleware`

### Branch Name
`be/security`

### Definition of Done
- Rate limiters applied globally and per-endpoint with correct thresholds
- Zod validation schemas reject malformed input with 422 and descriptive errors
- CORS blocks requests from disallowed origins
- Helmet headers present in all responses (verified with `curl -I`)
- `protect` middleware returns 401 for missing/expired/invalid tokens
- `protect` middleware returns 403 for restricted roles
- NoSQL injection payloads rejected
- HPP protection active
- All middleware composed in correct order in `app.ts`

---

## 9. Backend Testing

### Description
Write comprehensive tests across three levels: unit tests for utilities and services, API tests for route handlers, and integration tests for complete flows (auth → message → real-time).

### Deliverables

#### Test Setup
- Jest with `ts-jest` as test runner
- Separate `jest.config.ts` for each test type or a unified config
- `mongodb-memory-server` for integration tests (in-memory MongoDB)
- `supertest` for HTTP endpoint testing
- `socket.io-client` for Socket.IO integration tests
- Coverage threshold: ≥ 80% statements, branches, functions, lines

#### Unit Tests (`src/__tests__/unit/`)
| File | Tests |
|------|-------|
| `generateToken.test.ts` | access token signs correct payload, refresh token has longer expiry, invalid secret throws |
| `hashPassword.test.ts` | hash is not plaintext, compare returns true for matching, false for different |
| `ApiResponse.test.ts` | success returns correct shape, error returns correct shape, pagination helper works |
| `validators.test.ts` | each schema rejects invalid input, accepts valid input |
| `AppError.test.ts` | sets statusCode, message, isOperational correctly |

#### API Tests (`src/__tests__/api/`)
| File | Tests |
|------|-------|
| `auth.test.ts` | register → 201 + verification email sent; register duplicate → 409; login → 200 + tokens; login wrong password → 401; refresh → new tokens; email verify → 200 |
| `users.test.ts` | get me → 200; update profile → 200; search → paginated results; block → 200; blocked user cannot message |
| `messages.test.ts` | send message → 201; edit own message → 200; edit other's message → 403; delete for everyone → 200; fetch paginated → correct order |
| `conversations.test.ts` | create DM → 201; fetch list → array; mark read → 200 |
| `media.test.ts` | upload image → 201; upload invalid type → 400; upload too large → 413; delete → 200 |

#### Integration Tests (`src/__tests__/integration/`)
| Flow | Steps |
|------|-------|
| Full Auth + Message | register user A → register user B → login both → create DM → send message → receive message via Socket → mark as read |
| Group Messaging | register 3 users → create group → send message → verify all receive |
| Block User Flow | user A blocks user B → user B tries to message → 403 → user A unblocks → message succeeds |
| Token Refresh | login → use access token → wait (or mock) expiry → refresh → use new token |
| File Upload + Messaging | upload image → use returned URL in send message → verify message has mediaUrl → delete message → verify Cloudinary cleanup |

#### CI Integration
- Tests run on every PR via GitHub Actions
- `npm test` runs unit + API + integration sequentially
- Code coverage report generated and posted to PR
- Socket.IO tests use a separate port to avoid conflicts

### GitHub Issue Title
`[BE] Write unit, API, and integration tests with Jest, Supertest, and Socket.IO client`

### Branch Name
`be/testing`

### Definition of Done
- Jest configured with `ts-jest`, `mongodb-memory-server`, `supertest`
- Unit tests: all utility functions covered
- API tests: all endpoints covered with happy + sad paths
- Integration tests: at least 3 end-to-end flows
- Socket.IO events tested with socket.io-client
- Coverage threshold ≥ 80%
- `npm test` passes with zero failures
- Tests run in CI (GitHub Actions) on push/PR

---

## 10. Deployment

### Description
Containerize the backend with Docker, manage environment variables, deploy to Render (or Railway/Fly.io), and set up a CI/CD pipeline with GitHub Actions.

### Deliverables

#### Docker Setup
`Dockerfile`:
```
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
EXPOSE 5000
CMD ["node", "dist/server.js"]
```

`.dockerignore`:
```
node_modules
dist
.env
.git
coverage
```

`docker-compose.yml` (local dev):
```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:7
    ports:
      - '27017:27017'
    volumes:
      - mongodb_data:/data/db
  redis:
    image: redis:7-alpine
    ports:
      - '6379:6379'
  app:
    build: .
    ports:
      - '5000:5000'
    depends_on:
      - mongodb
      - redis
    env_file: .env
volumes:
  mongodb_data:
```

#### Environment Variables
`.env.example`:
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/chatbot
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
EMAIL_FROM=noreply@chatbot.com
CLIENT_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3000
```

#### Render Deployment
- Web Service: Node, start command `node dist/server.js`
- Health check: `GET /api/health` returns `{ status: 'ok', uptime, dbConnected }`
- Auto-deploy from `main` branch via GitHub integration
- Environment variables set in Render dashboard
- MongoDB: Use MongoDB Atlas (free tier) or Render's managed MongoDB
- Redis: Use Render's managed Redis or Upstash

#### CI/CD Pipeline (`.github/workflows/ci.yml`)
```yaml
name: CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run lint

  test:
    runs-on: ubuntu-latest
    services:
      mongodb:
        image: mongo:7
        ports: ['27017:27017']
      redis:
        image: redis:7-alpine
        ports: ['6379:6379']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm test
      - run: npm run test:coverage
      - uses: actions/upload-artifact@v4
        with: { name: coverage, path: coverage }

  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-artifact@v4
        with: { name: build, path: dist }

  deploy:
    needs: [lint, test, build]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to Render
        run: curl -X POST ${{ secrets.RENDER_DEPLOY_HOOK }}
```

### GitHub Issue Title
`[BE] Set up Docker, environment configuration, Render deployment, and CI/CD pipeline`

### Branch Name
`be/deployment`

### Definition of Done
- Dockerfile builds successfully and produces a < 200MB image (multi-stage)
- `docker-compose up` starts app, MongoDB, and Redis with a single command
- `.env.example` documents every required variable
- `GET /api/health` returns 200 with DB and Redis connection status
- Deployed to Render and publicly reachable at `https://chatbot-api.onrender.com`
- GitHub Actions CI runs lint, test, build on every PR
- GitHub Actions CD auto-deploys `main` to Render
- Deployment secrets stored in GitHub Secrets / Render dashboard
- No hardcoded secrets in the codebase

---

## Summary of All Issues

| # | Area | Issue Title | Branch | Est. Effort |
|---|------|-------------|--------|-------------|
| 1 | Architecture | `[BE] Set up backend project structure, Express server, and configuration` | `be/backend-architecture` | 2 days |
| 2 | Database | `[BE] Design and implement MongoDB schemas for all entities` | `be/database-design` | 2 days |
| 3 | Auth | `[BE] Implement complete authentication system with JWT, email verification, and password reset` | `be/auth-system` | 4 days |
| 4 | Users | `[BE] Implement user management APIs — profile, search, settings, block` | `be/user-management` | 2 days |
| 5 | Messaging | `[BE] Implement messaging APIs — send, edit, delete, fetch conversations and messages` | `be/messaging-apis` | 4 days |
| 6 | Realtime | `[BE] Implement Socket.IO real-time communication — messaging, typing, presence, read receipts` | `be/realtime-communication` | 3 days |
| 7 | Media | `[BE] Implement media upload service with Cloudinary integration` | `be/media-service` | 2 days |
| 8 | Security | `[BE] Implement security — rate limiting, validation, CORS, Helmet, auth middleware` | `be/security` | 2 days |
| 9 | Testing | `[BE] Write unit, API, and integration tests with Jest, Supertest, and Socket.IO client` | `be/testing` | 4 days |
| 10 | Deploy | `[BE] Set up Docker, environment configuration, Render deployment, and CI/CD pipeline` | `be/deployment` | 3 days |

**Total estimated effort: 28 days**
