# PlantOps

Maintenance management for industrial machines: an asset register, work orders with a full status history, preventive maintenance that schedules itself, and a dashboard showing what is down right now and where downtime is going.

Built as a portfolio project with factories and shipyards in mind (SMT lines, injection molding, CNC shops, utilities).

## Features

- **Machines / assets**: code, name, location or production line, manufacturer, status (running / down / maintenance). Every status change opens or closes a downtime record, so availability is measured, not guessed.
- **Work orders**: corrective or preventive, priority, assigned technician, due date, notes. Status moves `open → in progress → done` (with a step back and a reopen). Every change is stored with who made it, when, and an optional comment. A technician can bring the machine back to *running* in the same step.
- **Preventive maintenance**: recurring tasks per machine (every N days). `plantops:generate-preventive` runs hourly, opens a work order for each due task and moves the schedule to its next date. It is idempotent, skips missed cycles, and never stacks a new work order on an unfinished one.
- **Dashboard**: machines stopped now (with the work order handling each one), overdue work orders, downtime per machine over the last 30 days split into unplanned vs planned, plant availability, and preventive tasks due this week.
- **English & Bahasa Indonesia**: EN / ID switch in the header (stored in a cookie), covering the UI, flash messages and validation errors.
- **Light & dark mode**: theme toggle in the header, or follow the system setting.
- **Roles** (policies):
  - **Admin**: everything, including deleting machines.
  - **Supervisor**: manages machines, work orders and preventive schedules.
  - **Technician**: reports problems, updates the status of work orders assigned to them.

## Stack

Laravel 12 · Inertia 2 · React 19 + TypeScript · Tailwind 4 (Laravel React starter kit) · Pest · SQLite in development, Postgres on Heroku in production (tests run on SQLite and Postgres in CI, and were checked on MariaDB)

## Getting started

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
composer run dev
```

`composer run dev` starts the web server, queue worker, Vite and the scheduler (`schedule:work`). Open http://localhost:8000.

### Demo accounts

All demo accounts use the password `password`.

| Role       | Email                                                          |
| ---------- | -------------------------------------------------------------- |
| Admin      | admin@plantops.test                                            |
| Supervisor | supervisor@plantops.test                                       |
| Technician | budi@plantops.test, rina@plantops.test, agus@plantops.test, dewi@plantops.test |

The seed data is a plant with 14 machines, 30 days of downtime history, open and overdue work orders, and preventive schedules (some already due, so the generator has something to do).

### Preventive generator

```bash
php artisan plantops:generate-preventive   # run once by hand
php artisan schedule:work                  # run the scheduler locally
```

In production, add the usual cron entry: `* * * * * php artisan schedule:run`.

## Deploying to Heroku

The repo is set up for Heroku (`Procfile`, `app.json`). With the GitHub Student Developer Pack's Heroku credit, a Basic dyno (always on) plus Heroku Postgres Essential-0 fits inside the monthly credit.

1. **Create the app** from the Heroku dashboard (or `heroku create plantops-demo`) and connect this GitHub repo under *Deploy → GitHub*.
2. **Buildpacks**, in this order: `heroku/nodejs` (builds the Vite assets), then `heroku/php`.

    ```bash
    heroku buildpacks:add --index 1 heroku/nodejs
    heroku buildpacks:add --index 2 heroku/php
    ```

3. **Add-ons:** Heroku Postgres (`essential-0`) and Heroku Scheduler. Postgres sets `DATABASE_URL`, which the app reads automatically.

    ```bash
    heroku addons:create heroku-postgresql:essential-0
    heroku addons:create scheduler:standard
    ```

4. **Config vars** (*Settings → Reveal Config Vars*). Generate the key locally with `php artisan key:generate --show`.

    ```env
    APP_KEY=base64:...
    APP_NAME=PlantOps
    APP_ENV=production
    APP_DEBUG=false
    APP_TIMEZONE=Asia/Jakarta
    DB_CONNECTION=pgsql
    LOG_CHANNEL=stderr
    SESSION_SECURE_COOKIE=true
    DEMO_MODE=true
    ```

5. **Dyno type:** set `web` to **Basic** so it never sleeps (Eco dynos sleep after 30 minutes idle).
6. **Deploy** the `main` branch. The release phase runs the migrations and, on the first release, loads the demo data (`plantops:reset-demo --if-empty`). Every dyno boot caches config and routes (`php artisan optimize`).
7. **Heroku Scheduler** (*Resources → Heroku Scheduler*), add two jobs:

    | Job | Frequency |
    | --- | --- |
    | `php artisan plantops:generate-preventive` | Every hour |
    | `php artisan plantops:reset-demo` | Every day at 20:00 UTC (03:00 WIB) |

    Heroku Scheduler runs these commands directly, so `schedule:run` is not needed there. The same jobs are defined in `routes/console.php` for hosts with a regular cron.

CI runs the test suite on both SQLite and Postgres.

### Demo mode

With `DEMO_MODE=true`:

- self-registration is closed (visitors use the demo accounts, offered as one-click buttons on the login page);
- demo accounts cannot change their email or password or delete themselves;
- `plantops:reset-demo` wipes the database and reseeds it every night at `DEMO_RESET_AT` (default 03:00, app timezone), so overdue work orders, downtime and due preventive tasks always look current.

The reset command refuses to run when demo mode is off unless you pass `--force`.

## Tests

```bash
php artisan test
```

Feature tests cover machine CRUD and downtime logging, the work order lifecycle and history, role permissions, the preventive generator, the dashboard numbers and the demo seeder.
