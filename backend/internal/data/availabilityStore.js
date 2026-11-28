// Merges booked date ranges from all iCal feeds and keeps an in-memory
// cache that's refreshed on a timer.

/**
 * Merges overlapping/adjacent booked ranges from all platforms into single blocks
 * so they don't show up as separate entries.
 *
 * @param ranges - the booked dates
 * @returns {*[]} - the merged dates
 */
function mergeRanges(ranges) {
    if (ranges.length === 0) return [];

    const sorted = [...ranges].sort((a, b) => a.start.localeCompare(b.start));
    const merged = [];

    for (const current of sorted) {
        const last = merged[merged.length - 1];

        if (last && current.start <= last.end) {
            // Overlapping or touching: extend the existing block
            last.end = current.end > last.end ? current.end : last.end;
            if (!last.sources.includes(current.source)) {
                last.sources.push(current.source);
            }
        } else {
            const { source, ...rest } = current;
            merged.push({ ...rest, sources: [source] });
        }
    }

    return merged;
}

/**
 * @param feeds - [{ source, url }]
 * @param fetchBookedRanges - iCal client function (feed) => Promise<ranges>
 * @param refreshIntervalMs - how often to re-fetch
 */
function createAvailabilityStore({ feeds, fetchBookedRanges, refreshIntervalMs }) {
    let cachedBookedRanges = [];
    let lastUpdated = null;
    let lastFeedErrors = {};

    async function fetchFeed(feed) {
        try {
            const ranges = await fetchBookedRanges(feed);
            delete lastFeedErrors[feed.source];
            return ranges;
        } catch (err) {
            console.error(`Failed to fetch ${feed.source} feed:`, err.message);
            lastFeedErrors[feed.source] = err.message;
            return [];
        }
    }

    async function refresh() {
        const results = await Promise.all(feeds.map(fetchFeed));
        const allRanges = results.flat();

        cachedBookedRanges = mergeRanges(allRanges);
        lastUpdated = new Date().toISOString();

        console.log(
            `[${lastUpdated}] Refreshed availability: ${cachedBookedRanges.length} merged booked ranges ` +
            `(from ${allRanges.length} raw entries across ${feeds.length} feeds).`
        );
    }

    // Starts the initial fetch plus the recurring refresh timer.
    function startRefreshing() {
        refresh(); // fetch immediately
        setInterval(refresh, refreshIntervalMs); // then on a timer
    }

    // Always returns the current cached state.
    function getSnapshot() {
        return {
            lastUpdated,
            bookedRanges: cachedBookedRanges,
            feedErrors: lastFeedErrors,
        };
    }

    return { refresh, startRefreshing, getSnapshot };
}

module.exports = { createAvailabilityStore, mergeRanges };
