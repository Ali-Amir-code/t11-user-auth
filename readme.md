# Modular User Authentication System (Node.js + Express + MongoDB)

A small, modular authentication system using ES modules. Features:
- Register with email verification
- Login with JWT access token + refresh token (cookie-based)
- Logout (revokes refresh token)
- "Remember Me" functionality (longer refresh token cookie)
- Input validation & sanitization with `express-validator`
- Password hashing with `bcryptjs`
- Modular structure: routes / controllers / services / middleware / utils
- Uses environment variables for configuration

## Tech stack
- Node.js (ES Modules)
- Express
- MongoDB + Mongoose
- bcryptjs
- jsonwebtoken (JWT)
- nodemailer (email verification)
- express-validator
- cookie-parser, helmet, cors

## Project structure
```
├── server.js
├── config/
│   └── db.js
├── controllers/
│   └── authController.js
├── middleware/
│   ├── authMiddleware.js
│   └── validators.js
├── models/
│   └── User.js
├── routes/
│   └── authRoutes.js
├── services/
│   └── authService.js
├── utils/
│   ├── email.js
│   └── tokens.js
├── package.json
└── README.md

```

## Setup & run

1. Clone / copy files.
2. `npm install`
3. Create `.env` (use `.env.example`) and fill values:
   - `MONGO_URI` (mongodb connection)
   - `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`
   - SMTP settings for `nodemailer` if you want real email sending, otherwise verification link is printed to console.
4. Start server:
   - Development: `npm run dev` (requires `nodemon`)
   - Production: `npm start`

Server runs on `PORT` from `.env` (default `4000`).

## API endpoints

- `POST /api/auth/register`
  - Body: `{ fullName, email, password, confirmPassword }`
  - Registers user and sends verification email.

- `GET /api/auth/verify?token=...&id=...`
  - Verify account.

- `POST /api/auth/resend-verification`
  - Body: `{ email }`

- `POST /api/auth/login`
  - Body: `{ email, password, remember }`
  - Returns `accessToken` in response and sets `refreshToken` cookie.

- `POST /api/auth/refresh-token`
  - Reads `refreshToken` from cookie (or body) and issues new access token.

- `POST /api/auth/logout` (requires Authorization header with access token)
  - Clears refresh token cookie and removes refresh token from DB.

- Protected sample:
  - `GET /api/protected` (requires `Authorization: Bearer <accessToken>`)

## Sample test credentials
You can register any email. If SMTP not configured, the verification link will be printed to console.
Example:
- fullName: `Test User`
- email: `test@example.com`
- password: `Password123`

## Security notes
- Passwords are hashed using bcrypt.
- Inputs validated with `express-validator`.
- Use HTTPS in production and set `NODE_ENV=production` to force secure cookies.
- Refresh tokens stored in DB and removed on logout.
- Access tokens are short-lived (configurable via `.env`).

## Extensions / improvements
- Rate limiting for login attempts.
- Email templates and better logging.
- Support device/session listing and manual session revocation.


---

# Usage notes & security explanations (brief)

* **Email verification**: registration creates a one-time token stored on user and a verification link is emailed (or logged to console in development). The link calls `/api/auth/verify`.
* **Remember Me**: login accepts `remember` boolean. If true, refresh token expiry is extended (`REFRESH_TOKEN_EXPIRES_REMEMBER`).
* **Logout**: deletes refresh token from DB and clears cookie. Access tokens expire quickly and become useless once refresh token is revoked.
* **Input validation & sanitization**: implemented with `express-validator` and `validator`.
* **ORM / Prepared Statements**: using Mongoose prevents classic SQL injection and helps avoid manual query string concatenation.