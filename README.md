# Store Ratings Platform

Full-stack web app where users rate stores (1-5). Single login, three roles:
System Administrator, Normal User, Store Owner.

**Stack:** Express.js + Sequelize + PostgreSQL (backend), React + Vite (frontend).

## Folder structure

```
store-ratings/
├── backend/
│   ├── src/
│   │   ├── config/database.js
│   │   ├── models/ (User, Store, Rating)
│   │   ├── controllers/ (auth, user, store, rating)
│   │   ├── routes/
│   │   ├── middleware/ (auth, validators)
│   │   ├── utils/ (jwt, seed)
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/client.js
    │   ├── context/AuthContext.jsx
    │   ├── components/ (AppLayout, ProtectedRoute, StarPicker, SortableHeader)
    │   ├── pages/ (Login, Signup, Home, AccountPage, admin/, user/, owner/)
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    └── package.json
```

## Backend setup

1. `cd backend && npm install`
2. Copy `.env.example` to `.env` and fill in your PostgreSQL credentials.
3. Create the database: `createdb store_ratings` (or via pgAdmin).
4. `npm run seed` — creates a default admin (`admin@storeratings.com` / `Admin@1234`) and a demo store owner.
5. `npm run dev` (or `npm start`) — runs on `http://localhost:5000`. Tables are auto-created via `sequelize.sync()`.

## Frontend setup

1. `cd frontend && npm install`
2. Copy `.env.example` to `.env` (defaults to `http://localhost:5000/api`).
3. `npm run dev` — runs on `http://localhost:5173`.

## Default accounts (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | admin@storeratings.com | Admin@1234 |
| Store Owner | owner@storeratings.com | Owner@1234 |

Normal users sign up via the `/signup` page.

## Validation rules

- Name: 20-60 characters
- Address: max 400 characters
- Password: 8-16 characters, ≥1 uppercase, ≥1 special character
- Email: standard email format
- Rating: integer 1-5
