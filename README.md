# Ocean Shire Website Interface

A website to view current availability and contact information for the Ocean Shire rental.

Hosted on [oceanshireri.com](https://www.oceanshireri.com/)

## Usage

From the root, will run on http://localhost:3000:

```bash
npm install
```

```bash
npm start
```

## Project structure

```
frontend/                  Static site served by Express (HTML, CSS, JS, images)
backend/
  server.js                Entry point: wires config, data layer, and routes
  internal/
    config/                Environment variables and settings
    routes/                Maps API paths to handlers
    handlers/              Request handling: validation and responses
    middleware/            CORS, rate limiting
    data/
      availabilityStore.js Merged, cached availability (refreshed hourly)
      clients/             External connections: iCal feeds, email
```

API endpoints: `GET /api/availability`, `GET /api/health`, `POST /api/contact`.