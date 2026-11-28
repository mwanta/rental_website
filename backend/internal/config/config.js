// Loads and validates environment variables.

const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..');

require('dotenv').config({ path: path.join(PROJECT_ROOT, '.env') });

const PORT = process.env.PORT || 3000;

// Static frontend served by Express
const FRONTEND_DIR = path.join(PROJECT_ROOT, 'frontend');

// ICAL URLs
const FEEDS = [
    { source: 'vrbo', url: process.env.VRBO_ICAL_URL },
    { source: 'airbnb', url: process.env.AIRBNB_ICAL_URL },
].filter((feed) => {
    if (!feed.url) {
        console.warn(`Warning: no URL set for ${feed.source} (check your .env file). Skipping this feed.`);
        return false;
    }
    return true;
});

if (FEEDS.length === 0) {
    console.error('No iCal feed URLs configured. Add VRBO_ICAL_URL and/or AIRBNB_ICAL_URL to your .env file.');
    process.exit(1);
}

// How often to refresh the cached availability data
const REFRESH_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

// Contact form rate limit: max submissions per IP per window
const CONTACT_RATE_LIMIT = {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5,
};

/**
 * For the contact form
 *
 * Currently implemented providers: gmail, icloud, outlook, custom
 */
const EMAIL = {
    provider: (process.env.EMAIL_PROVIDER || 'gmail').toLowerCase(),
    user: process.env.EMAIL_USER,
    appPassword: process.env.EMAIL_APP_PASSWORD,
    toAddress: process.env.CONTACT_TO_ADDRESS || process.env.EMAIL_USER,
    customHost: process.env.EMAIL_HOST,
    customPort: Number(process.env.EMAIL_PORT) || 587,
    customSecure: process.env.EMAIL_SECURE === 'true',
};

module.exports = {
    PORT,
    FRONTEND_DIR,
    FEEDS,
    REFRESH_INTERVAL_MS,
    CONTACT_RATE_LIMIT,
    EMAIL,
};
