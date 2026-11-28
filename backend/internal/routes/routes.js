// Route table: maps API paths to handlers.

const express = require('express');
const { createAvailabilityHandlers } = require('../handlers/availabilityHandlers');
const { createContactHandlers } = require('../handlers/contactHandlers');

function createRouter({ availabilityStore, mailClient, contactRateLimiter }) {
    const router = express.Router();

    const availability = createAvailabilityHandlers({ availabilityStore });
    const contact = createContactHandlers({ mailClient, rateLimiter: contactRateLimiter });

    router.get('/api/availability', availability.getAvailability);
    router.get('/api/health', availability.getHealth);
    router.post('/api/contact', contact.postContact);

    return router;
}

module.exports = { createRouter };
