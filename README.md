# ✈️ AeroDesk — Airport Management System

Full-stack Airport Management System built with **Node.js + Express + MySQL**.  
Database normalized to **3NF** with proper constraints, triggers, and views.

---

## 📁 Folder Structure

```
airport-management/
├── database/
│   └── schema.sql            ← Run this first in MySQL
├── backend/
│   ├── config/
│   │   └── db.js             ← DB connection pool
│   ├── controllers/          ← Business logic
│   ├── models/               ← SQL queries
│   ├── routes/               ← Express routes
│   ├── server.js             ← Entry point
│   ├── .env                  ← DB credentials (edit this!)
│   └── package.json
└── frontend/
    └── index.html            ← Full UI (served by Express)
```

---

## 🚀 Setup Steps

### Step 1 — Import the Database

Open **MySQL Workbench** or your MySQL terminal and run:

```sql
SOURCE /path/to/airport-management/database/schema.sql;
```

Or in MySQL Workbench: File → Open SQL Script → select `schema.sql` → Run All

---

### Step 2 — Configure Environment

Edit `backend/.env` and set your MySQL password:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD_HERE
DB_NAME=airport_management
DB_PORT=3306
PORT=5000
```

---

### Step 3 — Install Dependencies

Open a terminal inside the `backend/` folder:

```bash
cd airport-management/backend
npm install
```

---

### Step 4 — Start the Server

```bash
npm start
```

Or with auto-reload:
```bash
npm run dev
```

You should see:
```
🛫  Airport Management Server running at http://localhost:5000
📡  API Base URL : http://localhost:5000/api
🌐  Frontend     : http://localhost:5000
```

---

### Step 5 — Open the App

Open your browser and go to:

```
http://localhost:5000
```

---

## 📡 REST API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | /api/passengers             | List all passengers      |
| POST   | /api/passengers             | Add passenger            |
| PUT    | /api/passengers/:id         | Update passenger         |
| DELETE | /api/passengers/:id         | Delete passenger         |
| GET    | /api/flights                | List all flights         |
| POST   | /api/flights                | Add flight               |
| PUT    | /api/flights/:id            | Update flight            |
| DELETE | /api/flights/:id            | Delete flight            |
| GET    | /api/bookings               | List all bookings        |
| POST   | /api/bookings               | New booking              |
| PUT    | /api/bookings/:id           | Update booking           |
| DELETE | /api/bookings/:id           | Delete booking           |
| GET    | /api/checkins               | List check-ins           |
| POST   | /api/checkins               | New check-in             |
| GET    | /api/boardings              | List boardings           |
| GET    | /api/boardings/summary      | View (joined data)       |
| GET    | /api/boardings/stats        | Boarded/Missed counts    |
| GET    | /api/boardings/audit        | Audit log                |
| POST   | /api/boardings              | New boarding             |
| PUT    | /api/boardings/:id          | Update boarding status   |
| GET    | /api/staff                  | List staff               |
| POST   | /api/staff                  | Add staff                |
| GET    | /api/counters               | List counters            |
| POST   | /api/counters               | Add counter              |
| GET    | /api/health                 | Health check             |

---

## 🗄️ Database Design (3NF)

### Tables
- **passenger** — PK, UNIQUE phone, CHECK 10-digit phone
- **flight** — PK, UNIQUE flight_number, CHECK source ≠ destination
- **booking** — UNIQUE (passenger, flight) pair, FK → passenger, flight
- **staff** — Check-in and boarding staff
- **check_in_counter** — UNIQUE counter number
- **check_in** — UNIQUE booking (one check-in per booking), FK → booking, counter, staff
- **boarding_pass** — UNIQUE check-in, FK → check_in
- **boarding** — UNIQUE boarding_pass, FK → boarding_pass
- **boarding_audit** — Auto-populated by trigger on status change

### View
- **vw_boarding_summary** — Full joined view across all tables

### Trigger
- **trg_boarding_status_audit** — Fires on UPDATE to boarding, logs old/new status

---

## ⚙️ Requirements

- Node.js v18+
- MySQL 8.0+
- npm

---

## 🐞 Troubleshooting

| Problem | Fix |
|---------|-----|
| `ER_ACCESS_DENIED_ERROR` | Check DB_USER / DB_PASSWORD in `.env` |
| `ER_BAD_DB_ERROR` | Run `schema.sql` first |
| Port 5000 busy | Change `PORT=5001` in `.env` |
| CORS error | Frontend must be opened via `http://localhost:5000`, not as a file |
