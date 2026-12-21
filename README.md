# DriveEasy - Car and Bike Rental System

DriveEasy is a full stack web app for a rental company. Customers browse vehicles, find the nearest branch and book a vehicle. Admins manage vehicles, branches and bookings. Built for the **CSSE4103 Full Stack Web Development** course project.

## Live demo

- App: https://eazydriveapp-client.onrender.com
- API: <your server link on Render>

The free hosting plan sleeps when idle. The first request can take about a minute.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@driveeasy.com | Admin@123 |
| Customer | ahmed@gmail.com | Pass@123 |

These accounts are for marking only and contain sample data.

## Features

**Customer**
- Register, log in (JWT) and edit the profile
- Search and filter vehicles (name, type, branch, available only)
- **Location-based service:** the browser location finds the nearest branch (Haversine distance) and shows it on a map
- Book a vehicle: pick-up and drop-off branch, dates, payment method, insurance, live price receipt
- View and cancel bookings

**Admin**
- Dashboard: totals, revenue, availability, recent bookings
- Add, edit and delete vehicles and branches
- View all bookings and mark a vehicle as returned (late fee is calculated)

## Business rules (calculated on the server)

- Days = rental days rounded up
- Total = days x daily rate + 5 OMR if insurance is selected
- Late fee = late days x daily rate x 0.2
- A vehicle cannot be booked for dates that overlap another booking
- Only an admin can add, edit or delete vehicles and branches

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React 19, Vite, Redux Toolkit, React Router, Formik + Yup, Bootstrap, reactstrap |
| Backend | Node.js, Express 5, Mongoose, JWT, bcrypt |
| Database | MongoDB Atlas |
| Tests | Vitest, React Testing Library |
| DevOps | Docker, Docker Compose, Render |

## Project structure

```
EazyDriveApp/
  client/              React app
    src/components/    Header, Footer, VehicleCard, route guards, login, register
    src/pages/         customer pages, About
    src/pages/admin/   admin pages
    src/features/      Redux slices (user, branch, vehicle, rental)
    src/utils/         price, status and distance helpers
    src/validations/   Yup schemas
    src/test/          automated tests
  server/              Express API
    models/            Users, Branches, Vehicles, Rentals
    middleware/        auth (protect, adminOnly)
    utils/             rentalCalc.js, seed.js
    index.js           routes
  docker-compose.yml
```

## Database (MongoDB)

Collections: **Users** (login), **Branches**, **Vehicles**, **Rentals**. Each of the last three has at least 5 documents (text, number, boolean and date fields).

## API summary

| Method | Route | Access |
| --- | --- | --- |
| POST | /register, /login | public |
| GET, PUT | /profile | logged in |
| GET | /branches, /vehicles, /vehicles/:id | public |
| POST, PUT, DELETE | /branches, /vehicles | admin |
| POST | /rentals | logged in |
| GET | /rentals/mine, /rentals/:id | logged in (owner or admin) |
| PATCH | /rentals/:id/cancel | owner |
| GET | /rentals, /stats | admin |
| PATCH | /rentals/:id/return | admin |

## Run locally

Requirements: Node 20 or newer and a MongoDB Atlas connection string.

```bash
cd EazyDriveApp

# server
cd server
cp .env.example .env        # then fill in MONGO_URI and JWT_SECRET
npm install
node utils/seed.js          # sample data
npm start                   # http://localhost:3003

# client (new terminal)
cd client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

## Run with Docker

```bash
cd EazyDriveApp
# server/.env must exist (see above)
docker compose up --build
```
Open http://localhost:8080. Stop with `docker compose down`.

## Tests

```bash
cd client
npm test
```
26 automated tests cover price and status calculations, distance and nearest branch, form validation and two components.

## Team

| Name | Role |
| --- | --- |
| <Your name> | Front-end: customer and admin pages, Redux slices |
| <Teammate name> | <Her role: login and register, ...> |

Full roles, references and AI tools used are listed on the **About** page inside the app.

## Environment variables

| Variable | Where | Meaning |
| --- | --- | --- |
| PORT | server | server port (default 3003) |
| MONGO_URI | server | MongoDB Atlas connection string |
| JWT_SECRET | server | secret used to sign login tokens |
| VITE_API_URL | client | address of the API |

Real `.env` files are never committed.