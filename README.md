# MA point Home

A full stack website for the MA point Home real estate agency.

## Folders

- `frontend/` — React + Vite + TypeScript + Tailwind CSS
- `backend/` — Laravel API with MySQL

## Run the backend

1. Create the database: `CREATE DATABASE manpointhome;`
2. Copy `backend/.env.example` to `backend/.env` and set `DB_*` values.
3. `cd backend && composer install && php artisan key:generate && php artisan migrate --seed && php artisan storage:link`
4. Create an admin account (credentials live only in the database):
   `php artisan admin:create`
5. Start the server: `php artisan serve --host=127.0.0.1 --port=8000`

## Run the frontend

1. `cd frontend && npm install`
2. `npm run dev` (opens http://127.0.0.1:5173, proxies /api to the backend)

## Admin panel

Open `http://127.0.0.1:5173/admin` and sign in with the account created in step 4.

Properties, photos, client requests and comments are managed there. No password or client data is stored in the code.
