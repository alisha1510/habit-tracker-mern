# Habit Tracker

A small full-stack app for tracking daily habits, built with MongoDB, Express, React and Node.

It's easy to lose track of whether you've actually kept a habit going. Here you add a habit, tick it off each day, and the app keeps count. Every habit shows its last 7 days, the current streak and the best streak, and there's a summary at the top for the day and the week.

## What it can do

- Add, edit and delete habits (name, short description, colour)
- Mark a habit done for today with one click, or tap any of the last 7 days to mark or undo it
- Show the current streak and the best streak for each habit. A streak only breaks after a full day is missed, so you don't lose it just because you haven't ticked today yet.
- Show a summary: habits done today, best streak, longest streak ever, and the 7-day completion rate
- Check the input on both the frontend and the backend and show clear error messages
- Use the user's own local date for "today", not the server's date, so streaks don't flip at the wrong hour

## Built with

- MongoDB with Mongoose (I used a free MongoDB Atlas cluster)
- Express 5 and Node.js
- React 19 with Vite
- Jest and Supertest for the backend tests, Vitest and Testing Library for the frontend tests

## How the code is organised

The project has two main folders, `server` and `client`.

```
server/src
  models/        the Habit schema and its validation rules
  controllers/   what happens for each request
  routes/        which URL goes to which controller
  middleware/    id check, 404 handler, one place that handles all errors
  utils/         streak and date logic, kept separate so it's easy to test
  app.js         the Express app
  server.js      connects to MongoDB and starts the server

client/src
  api.js         every call to the backend lives here
  components/    HabitForm, HabitCard, StatsBar
  utils/         date helpers and form validation
  App.jsx        holds the state and ties it together
```

A request goes from a React component, through `api.js` and the Vite proxy, to an Express route, then the controller, the Mongoose model and MongoDB. Any error on the server ends up in one error handler that returns a clean JSON message with a 400, 404 or 500 status.

Each habit stores the days it was completed as a list of date strings like `2026-12-21`. Plain strings avoid time zone problems between the browser and the server. Streaks aren't stored; they're worked out from that list each time, so nothing can get out of sync.

## API

```
GET     /api/health
GET     /api/habits?today=YYYY-MM-DD      list habits with their streaks
POST    /api/habits                       create a habit
GET     /api/habits/:id                   get one habit
PUT     /api/habits/:id                   change name, description or colour
DELETE  /api/habits/:id                   delete a habit
POST    /api/habits/:id/toggle            body { "date": "YYYY-MM-DD" }, marks the day done or undoes it
GET     /api/habits/stats?today=...       numbers for the summary
```

Errors come back like this: `{ "error": "Validation failed", "details": ["Name is required"] }`

## Running it locally

You need Node.js 20 or newer, Git, and a MongoDB database (a free Atlas cluster works, or a local install).

1. Clone the repo

```
git clone https://github.com/alisha1510/habit-tracker-mern.git
cd habit-tracker-mern
```

2. Install the packages for both folders

```
cd server
npm install
cd ../client
npm install
cd ..
```

3. Create the backend settings file. On Windows (PowerShell):

```
copy server\.env.example server\.env
```

On macOS or Linux use `cp server/.env.example server/.env`.

Open `server/.env` and set `MONGODB_URI` to your own connection string. For Atlas it looks like this:

```
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/habit-tracker?appName=Cluster0
```

For a local MongoDB use `mongodb://127.0.0.1:27017/habit-tracker`. The `.env` file is ignored by Git, so the password is never uploaded.

4. Start the backend in one terminal

```
cd server
npm run dev
```

You should see `MongoDB connected` and `API listening on http://localhost:5000`.

5. Start the frontend in a second terminal

```
cd client
npm run dev
```

Open http://localhost:5173 in your browser.

## Tests

```
cd server
npm test

cd ../client
npm test
```

The backend tests cover the streak and date logic (gaps, duplicates, unsorted dates, leap years, year ends) and every API endpoint, including bad input, wrong ids, broken JSON and missing habits. They use a small in-memory replacement for the model that still runs the real Mongoose validation, so they don't need a database.

There are also integration tests that run against a real MongoDB. They're skipped unless you set `TEST_MONGODB_URI`, and they delete everything in the habits collection of that database, so use a throwaway one:

```
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/habit-tracker-test npm test
```

The frontend tests cover the form validation, the error message when saving fails, and the buttons on a habit card.

I also tested by hand: adding habits, leaving the name empty, completing today and earlier days, editing, deleting, and refreshing the page to check the data was still there.

## Things it doesn't do yet

- There are no user accounts. Everyone who can reach the API sees the same habits. Real use would need login and a user id on each habit.
- Only daily habits. No weekly or custom schedules.
- The check against future dates allows one extra day, so people ahead of UTC can log today. In an edge case someone could log tomorrow.
- The habit list isn't paginated.
- The API tests with the in-memory model don't exercise real MongoDB behaviour, which is what the integration tests are for.

## Screenshots

Dashboard with habits, streaks and the summary:

![Dashboard](docs/screenshots/dashboard.png)

Validation error when the name is empty:

![Validation](docs/screenshots/validation.png)

Adding a new habbit:

![Streaks](docs/screenshots/add.png)

Streaks across the week:

![Streaks](docs/screenshots/streaks.png)

Adding a second habbit:

![Streaks](docs/screenshots/add2.png)

Deleting a habbit:

![Streaks](docs/screenshots/delete.png)

After deleting a habbit:

![Streaks](docs/screenshots/afterdelete.png)

## How I used Code0

### Task 1: Understanding the habit completion flow
- **What I asked:** Trace what happens when I tick a habit as done, from HabitCard.jsx to MongoDB, without changing code.
- **How it helped:** It listed the path from the React component through App.jsx, api.js, the Vite proxy, the Express route, the controller and the Mongoose model.
- **What I verified:** I checked the route and toggleCompletion in the code. I also noticed that server.js and app.js run at startup, not on every click.
- **Outcome:** I can explain the full request flow. No code was changed.

![Code0 tracing the toggle flow](docs/screenshots/code0-trace.png)

### Task 2: Status code for large requests
- **What I asked:** What status an oversized request returns, and to plan a fix.
- **How it helped:** It found the API returned 500 instead of 413 and planned the fix.
- **What I verified:** I checked errorHandler.js and ran the existing tests.
- **Outcome:** I added the 413 handling myself.

![Code0 plan for the 413 fix](docs/screenshots/code0-413-plan.png)

### Task 3: Description validation mismatch
- **What I asked:** Whether frontend and backend description rules match.
- **How it helped:** It compared validation.js with the Mongoose model.
- **What I verified:** I checked both files and ran the existing tests.
- **Outcome:** The frontend now trims before checking the length.

![Code0 finding the validation mismatch](docs/screenshots/code0-validation.png)

### Task 4: Repeated clicks
- **What I asked:** What happens if a habit day is clicked twice quickly.
- **How it helped:** It explained how the two requests can overlap.
- **What I verified:** I checked toggleCompletion, which reads the habit before updating it.
- **Outcome:** Noted as a known limitation

![Code0 explaining the double click issue](docs/screenshots/code0-double-click.png)