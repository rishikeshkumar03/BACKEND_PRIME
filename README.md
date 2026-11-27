# PRIME TAXI ONE WAY — Backend API

Production-ready Node.js, Express & TypeScript REST API service for **PRIME TAXI ONE WAY**, the premium vehicle rental and taxi booking platform serving Bihar, India.

Business Owners:
- **Rajeev Kumar**: `+91 9153711640`
- **Deepak Kumar**: `+91 93273 67770`

Frontend Website: [https://pritaxioneway.netlify.app](https://pritaxioneway.netlify.app)

---

## 📁 Architecture & Folder Structure

```text
PRIME_TAXI_ONE_WAY_BACKEND/
│
├── src/
│   ├── config/              # Centralized environment & app configuration
│   │   └── index.ts
│   ├── controllers/         # Request handling & business logic
│   │   ├── authController.ts
│   │   ├── bookingController.ts
│   │   ├── configController.ts
│   │   └── vehicleController.ts
│   ├── middleware/          # Security, rate-limiting & auth guards
│   │   ├── auth.ts
│   │   ├── errorHandler.ts
│   │   └── rateLimiter.ts
│   ├── models/              # Schema definitions & persistent JSON database
│   │   ├── db.ts
│   │   └── types.ts
│   ├── routes/              # Express API endpoint definitions
│   │   ├── authRoutes.ts
│   │   ├── bookingRoutes.ts
│   │   ├── configRoutes.ts
│   │   ├── vehicleRoutes.ts
│   │   └── index.ts
│   ├── services/            # WhatsApp & Evolution Go integration
│   │   └── evolutionService.ts
│   ├── utils/               # Formatting, normalization & helpers
│   │   └── whatsapp.ts
│   └── index.ts             # Express server entry point
│
├── data/                    # Persistent storage directory
│   └── db.json              # Persistent JSON database (bookings, fleet, logs)
│
├── dist/                    # Compiled JavaScript files (generated via npm run build)
├── .env.example             # Template for environment variables
├── .gitignore               # Git ignore rules for node_modules, dist, .env
├── package.json             # Dependencies and build scripts
├── render.yaml              # Render cloud deployment blueprint
├── README.md                # Project documentation & local setup guide
├── DEPLOYMENT.md            # Step-by-step Render & Netlify deployment guide
└── test-api.js              # Automated integration test suite
```

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
*(On Windows PowerShell: `Copy-Item .env.example .env`)*

### 4. Build the TypeScript Code
```bash
npm run build
```

### 5. Start the Server
- **Production mode**:
  ```bash
  npm run start
  ```
- **Development mode (with auto-reload)**:
  ```bash
  npm run dev
  ```

Server will start on `http://localhost:5000`.

---

## 🌐 API Endpoints Reference

### Public Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API status and greeting |
| `GET` | `/api/health` | Service health status and owner details |
| `POST` | `/api/bookings` | Submit booking enquiry (generates dual WhatsApp links) |
| `GET` | `/api/vehicles` | List fleet vehicles (supports `?category=SUV\|SEDAN\|MINI`) |
| `GET` | `/api/config/owners` | Retrieve public owner contact details |

### Owner Authentication

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/admin/login` | Owner login with 10-digit mobile number & password |
| `POST` | `/api/admin/logout` | Clear owner session |
| `GET` | `/api/admin/me` | Verify active owner session |

### Protected Owner Management (Requires JWT Token)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/bookings` | View all customer bookings (with search & status filters) |
| `PATCH` | `/api/bookings/:id/status` | Update booking status (`new`, `pending`, `confirmed`, `cancelled`) |
| `POST` | `/api/vehicles` | Add new vehicle to fleet |
| `PATCH` | `/api/vehicles/:id/availability` | Toggle vehicle availability |
| `DELETE` | `/api/vehicles/:id` | Remove vehicle from fleet |
| `PUT` | `/api/config/owners` | Update owner phone & WhatsApp numbers |
| `GET` | `/api/config/evolution` | Inspect Evolution Go status |
| `PUT` | `/api/config/evolution` | Update Evolution Go settings |
| `POST` | `/api/config/evolution-test` | Send test WhatsApp notification |
| `GET` | `/api/config/audit-logs` | Retrieve security and action audit logs |

---

## 🧪 Testing the API

Run the automated test suite against the running server:
```bash
npm test
```
The test suite validates:
1. Health check status (`200 OK`)
2. Customer booking submission (`201 Created` + Reference ID + WhatsApp links)
3. Owner 1 login with Rajeev Kumar (`9153711640`)
4. Owner 2 login with Deepak Kumar (`9327367770`)
5. Invalid password detection (`401 Unauthorized`)
6. Missing field validation (`400 Bad Request`)
7. Unknown route 404 handling (`404 JSON`)
8. Vehicles catalog retrieval (`200 OK`)
9. Owner configuration retrieval (`200 OK`)

---

## 🔒 Security & Privacy Features

- **No Plaintext Passwords**: Password verification uses salted bcrypt hashing (`ADMIN_PASSWORD_HASH`).
- **Owner-Exclusive Authentication**: Only the verified phone numbers of Rajeev Kumar and Deepak Kumar can authenticate.
- **Audit Logging**: Every login attempt (success or failure) and admin action is recorded in `data/db.json` with timestamp and IP address.
- **Strict Rate Limiting**: Protects login and booking endpoints against brute-force attacks and abuse.
- **Zero-Crash Resilience**: Every API endpoint guarantees a structured JSON response, eliminating `Unexpected end of JSON input` errors.
