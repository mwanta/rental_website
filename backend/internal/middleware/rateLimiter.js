// In-memory rate limiting keyed by IP (or any string).

function createRateLimiter({ windowMs, max }) {
    const log = new Map(); // key -> array of timestamps

    /**
     * Records an attempt for `key` and returns true if it exceeds the limit.
     */
    function isLimited(key) {
        const now = Date.now();
        const timestamps = (log.get(key) || []).filter((t) => now - t < windowMs);
        timestamps.push(now);
        log.set(key, timestamps);

        return timestamps.length > max;
    }

    return { isLimited };
}

module.exports = { createRateLimiter };
