Meeple & Dice — Board Game & Hobby Club

A full-stack JavaScript web application built with Node.js, Express.js, and Vanilla HTML/CSS/JS 
The project simulates a live board game and tabletop RPG club portal featuring asynchronous table 
reservations with dual-layer validation and real-time hall monitoring via periodic polling.

Features:

1. Asynchronous Table Reservation Form (Client & Server Validation)
- Diverse Input Types (`public/index.html`): Includes 7 form fields across 6 distinct HTML input types:
  - `text` — Full Name, Club Member Pass ID, Optional Table Note
  - `email` — Participant Email Address
  - `select` — Club Session / Game Table dropdown (dynamically populated with remaining seats)
  - `number` — Seats to Reserve (`1–4`)
  - `radio` — Experience Level (`beginner`, `intermediate`, `veteran`)
  - `checkbox` — Agreement to club fair-play rules
- Frontend Validation (`public/js/validators.js`): Validates required fields, numeric ranges, email formatting, name characters,
  and a custom regular expression for the Club Member Pass ID (`/ ^CLUB-\d{4}$ /i`, e.g., `CLUB-2026`) before sending any network request.
- Asynchronous Submission (`public/js/app.js`): Sends valid payloads via `fetch()` (`POST /api/registrations`) without
  reloading the page.
- Backend Validation & Processing (`src/validators/registrationValidator.js`, `src/services/registrationService.js`): Re-validates all
  incoming fields on the server, checks live seat capacity for the selected table, generates a unique booking code (`CLUB-RES-XXX`),
  and returns structured JSON responses (`201 Created`, `400 Bad Request`, or `409 Conflict`).
- Server Validation Test Mode: Includes a "Skip frontend validation"* checkbox in the UI so server-side `400` validation errors can be
  demonstrated directly in the browser.

2. Periodic Asynchronous Live Club Pulse
- Automatic Polling (`public/js/app.js`): Queries `GET /api/live/pulse` asynchronously every 4 seconds using `setInterval()`
  and `fetch()`. Users can also pause/resume polling or trigger an immediate manual refresh.
- Dynamic Server Data (`src/services/liveService.js`): Generates fresh hall metrics on every request (active players in the hall,
  total reserved seats, dice rolls per hour, espresso cups left, current club vibe), live table status/occupancy bars, and a rotating
  activity feed.
