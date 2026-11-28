// Entry point: wires up config, data layer, and routes, then starts the server.

const express = require('express');
const config = require('./internal/config/config');
const { fetchBookedRanges } = require('./internal/data/clients/icalClient');
const { createMailClient } = require('./internal/data/clients/mailClient');
const { createAvailabilityStore } = require('./internal/data/availabilityStore');
const { cors } = require('./internal/middleware/cors');
const { createRateLimiter } = require('./internal/middleware/rateLimiter');
const { createRouter } = require('./internal/routes/routes');

// Data layer
const availabilityStore = createAvailabilityStore({
    feeds: config.FEEDS,
    fetchBookedRanges,
    refreshIntervalMs: config.REFRESH_INTERVAL_MS,
});
const mailClient = createMailClient(config.EMAIL);
const contactRateLimiter = createRateLimiter(config.CONTACT_RATE_LIMIT);

// HTTP
const app = express();
app.use(cors);
app.use(express.json()); // parses JSON bodies
app.use(express.static(config.FRONTEND_DIR)); // serves the frontend
app.use(createRouter({ availabilityStore, mailClient, contactRateLimiter })); // /api/*

app.listen(config.PORT, () => {
    console.log(`Server running on http://localhost:${config.PORT}`);
    availabilityStore.startRefreshing();
});
