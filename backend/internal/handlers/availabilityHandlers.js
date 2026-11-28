// Handlers for availability and health endpoints.

function createAvailabilityHandlers({ availabilityStore }) {
    // Returns the merged list of booked date ranges from all platforms
    function getAvailability(req, res) {
        res.json(availabilityStore.getSnapshot());
    }

    // Simple health check
    function getHealth(req, res) {
        const { lastUpdated, feedErrors } = availabilityStore.getSnapshot();
        res.json({ status: 'ok', lastUpdated, feedErrors });
    }

    return { getAvailability, getHealth };
}

module.exports = { createAvailabilityHandlers };
