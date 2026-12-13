# Marquee: Event Ticket Booking System

A full-stack event ticket booking application built for the Incubyte TDD kata. Visitors register, browse and
search upcoming events, book tickets and cancel their own bookings. Admins create, edit and delete events and
release more seats.

| Layer    | Stack                                                                     |
| -------- | ------------------------------------------------------------------------- |
| Backend  | Node.js, TypeScript, Express 5, SQLite (`better-sqlite3`), JWT, Zod        |
| Frontend | React, React Router, Tailwind CSS 4, Vite                                  |
| Tests    | Vitest, Supertest, Testing Library                                         |

## Getting started

You need **Node.js 22.22.2 or newer** (Node 24.15+ also works). No database server is required.

### 1. Backend (http://localhost:4000)

```bash
cd backend
npm install
npm run seed   # creates the admin account and six demo events
npm run dev
```

The seed creates this local admin: **admin@example.com** / **Admin@12345**. Anyone who registers through the app
is a normal user; there is no API for becoming an admin.

To change settings, copy `backend/.env.example` to `backend/.env`. `JWT_SECRET` is mandatory when
`NODE_ENV=production`, and the default admin password should be changed before any deployment.

### 2. Frontend (http://localhost:5173)

In a second terminal:

```bash
cd frontend
npm install
npm run dev    # proxies /api to the backend on port 4000
```

### 3. Tests

```bash
cd backend  && npm test && npm run typecheck
cd frontend && npm test && npm run build
```

`npm run coverage` in either folder prints a coverage report. The committed results are in
[docs/test-report.md](docs/test-report.md): 94 backend and 23 frontend tests, all passing.

## API

All `/api/events` and `/api/bookings` routes need `Authorization: Bearer <token>`.

| Method and path                  | Access | Body or query                                                              |
| -------------------------------- | ------ | -------------------------------------------------------------------------- |
| `POST /api/auth/register`        | Public | `{ name, email, password }` (password of 8 to 72 characters)               |
| `POST /api/auth/login`           | Public | `{ email, password }`                                                      |
| `GET /api/events`                | User   | Upcoming events, soonest first                                             |
| `GET /api/events/search`         | User   | `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`          |
| `POST /api/events`               | Admin  | `{ code, name, venue, category, startsAt, price, seatsAvailable }`         |
| `PUT /api/events/:id`            | Admin  | Any subset of the fields above                                             |
| `DELETE /api/events/:id`         | Admin  |                                                                            |
| `POST /api/events/:id/add-seats` | Admin  | `{ seats }`                                                                |
| `POST /api/events/:id/book`      | User   | `{ tickets }`                                                              |
| `GET /api/bookings/me`           | User   |                                                                            |
| `POST /api/bookings/:id/cancel`  | Owner  |                                                                            |

`category` is one of `concert`, `conference`, `sports`, `theatre` or `other`. `startsAt` is ISO 8601 with a time
zone. `from` and `to` are inclusive and also accept a plain `YYYY-MM-DD` (a whole UTC day). Errors look like
`{ "error": { "code": "NOT_ENOUGH_SEATS", "message": "Only 5 seat(s) are available" } }`.

## Design

```
backend/src
  auth/      routes -> service -> repository, JWT service and guards
  events/    routes -> service -> repository, validation schemas
  bookings/  routes -> service -> repository
  http/      validation and central error handling
  db/        schema and seeding
  app.ts     composition root (dependencies are injected here)
frontend/src
  api/ auth/ components/ pages/ lib/
```

- **Layers:** HTTP handling, business rules and SQL are kept apart. `createApp` receives the database and the
  clock, so tests run against a temporary SQLite file and control "now".
- **No overselling:** a booking checks seats, decrements them and writes the record in one immediate
  transaction.
- **Money:** stored as integer paise. A booking keeps the total paid, so later price changes do not affect it.

### Decisions where the brief was silent

- Event codes are unique regardless of case and are stored in upper case.
- An upcoming event with confirmed bookings cannot be deleted. Deletion is otherwise a soft delete, so booking
  history survives and the code can be reused.
- An event counts as started from its scheduled instant onwards.
- The event list, search and admin screen show upcoming events only.

## Screenshots

| Sign in | Upcoming events |
| --- | --- |
| ![Sign in](docs/screenshots/01-sign-in.png) | ![Events](docs/screenshots/02-events.png) |

| Booking | Search and filter |
| --- | --- |
| ![Booking dialog](docs/screenshots/03-booking-dialog.png) | ![Search](docs/screenshots/04-search.png) |

| My bookings | Mobile |
| --- | --- |
| ![My bookings](docs/screenshots/05-my-bookings.png) | <img src="docs/screenshots/06-mobile.png" alt="Mobile view" width="260"> |

| Admin: manage events | Admin: add event | Duplicate code rejected |
| --- | --- | --- |
| ![Manage](docs/screenshots/07-admin.png) | ![Add event](docs/screenshots/08-admin-add-event.png) | ![Duplicate code](docs/screenshots/09-duplicate-code.png) |

## My AI Usage

### Tools Used

- **Claude** (by Anthropic), in an agentic coding session that wrote the initial backend and frontend, ran tests, captured screenshots, and drafted this README.
- **Gemini** (in Google Antigravity), used locally for assistance with frontend styling refinements, animations, and drafting the reflection below.
- **My own development work**, including understanding the application, reviewing and refining the implementation, working with the frontend and backend, integrating features, running the application locally, and validating its functionality.

### How I Used Them

I was actively involved throughout the development process. I used AI tools to accelerate certain development tasks, but I also worked on understanding the codebase, reviewing the implementation, making refinements, and ensuring the application worked as expected.

My contributions included:

- Understanding the assessment requirements and translating them into application functionality.
- Working with the existing project structure and understanding the separation between routes, services, repositories, and database operations.
- Reviewing the generated backend and frontend code and making changes where required.
- Working with React components, application pages, UI structure, and frontend functionality.
- Understanding and verifying the integration between the React frontend and Express backend.
- Setting up and running the application locally, configuring the environment, and seeding the SQLite database.
- Testing the complete application workflow, including registration, login, event browsing, searching, ticket booking, and cancellation.
- Verifying administrative functionality, including event creation, editing, deletion, and adding available seats.
- Reviewing test cases and checking important edge cases involving authentication, authorization, seat availability, booking cancellation, and transaction consistency.
- Validating the final application through local testing.

### Claude's Contribution

I gave Claude the assessment brief and asked it to complete the kata. It did the bulk of the initial build:

- Chose the stack, architecture, API details and the behaviour where the brief was silent.
- Wrote the tests first, ran them to see them fail, then wrote the implementation.
- Built the React interface and its initial visual design.
- Ran the app, captured the screenshots, generated the test report and drafted this README.

### Gemini's Contribution

After unpacking the bundle locally, I used Gemini in Google Antigravity to assist with frontend styling refinements and animations in `AdminPage`, `AuthPage`, `BookingsPage`, `EventsPage`, and shared components. It also assisted with drafting the reflection section.

I supplied the assessment brief and my Git identity. AI-assisted commits carry `Co-authored-by` trailers. Because the initial build was AI-driven, those commits are much closer together than hand-written work would be.

The Claude Code chat history is in the `prompts/` folder.

### Reflection

This project gave me an opportunity to work with a complete full-stack application involving React, TypeScript, Node.js, Express, SQLite, authentication, and automated testing.

Using Claude helped accelerate the initial setup, boilerplate, and test cases. I then worked with the generated code, reviewed the implementation, ran the application locally, and verified how the different parts of the system worked together.

I set up the backend and frontend, seeded the database, and tested the complete application flow, from user registration and event booking to cancellation and administrative operations.

I also focused on understanding important backend operations, particularly how seat availability is checked and how booking records and seat updates are handled together in a single SQLite transaction. I verified that bookings for past events were blocked and that only administrators could manage events or add seats.

On the frontend, I worked with the React application, its components, pages, API integration, and UI refinements to ensure a consistent user experience.

One of my biggest takeaways was understanding the value of Test-Driven Development (TDD), especially the red-green-refactor cycle. Writing tests before implementation makes it easier to identify edge cases, validate business rules, and catch problems early.

Overall, this project helped me improve my understanding of full-stack development, application architecture, API integration, database transactions, and testing. It also reinforced an important lesson: AI tools can accelerate development, but understanding the code, reviewing the implementation, and taking responsibility for the final product are essential.