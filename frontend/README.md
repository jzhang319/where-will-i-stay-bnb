# where-will-i-stay-bnb frontend

React + Redux app built with [Vite](https://vite.dev).

## Scripts

- `npm start` (or `npm run dev`): dev server at http://localhost:3000, with
  `/api` requests proxied to the Express backend on http://localhost:8000.
- `npm run build`: production build into `build/`, which the backend serves
  in production (see `backend/routes/index.js` and `vercel.json`).
- `npm run preview`: serve the production build locally.

Dev-only code checks `import.meta.env.DEV` / `import.meta.env.PROD`.
