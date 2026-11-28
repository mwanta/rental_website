// Client for the Vrbo / Airbnb iCal feeds.

const ical = require('node-ical');

/**
 * Fetches one iCal feed and returns the dates the rental is booked.
 * Throws if the feed can't be fetched or parsed.
 *
 * @param feed - { source: 'vrbo' | 'airbnb', url }
 * @returns {Promise<{start: string, end: string, summary: string, source: string}[]>}
 */
async function fetchBookedRanges(feed) {
    const events = await ical.async.fromURL(feed.url);

    return Object.values(events)
        .filter((e) => e.type === 'VEVENT')
        .map((e) => ({
            start: e.start.toISOString().split('T')[0], // YYYY-MM-DD
            end: e.end.toISOString().split('T')[0],
            summary: e.summary || 'Booked',
            source: feed.source,
        }));
}

module.exports = { fetchBookedRanges };
