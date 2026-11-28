// Handler for contact form submissions (including basic spam protection).

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SEND_FAILED = 'Message could not be sent right now. Please try again later.';

function createContactHandlers({ mailClient, rateLimiter }) {
    // Receives the contact form submission and emails it to the owner.
    async function postContact(req, res) {
        const { name, email, dates, message, website } = req.body || {};

        // Honeypot field: a real visitor never fills this in (it's hidden via
        // CSS on the form), but simple bots that auto-fill every field will.
        if (website) {
            return res.status(200).json({ ok: true }); // pretend success, do nothing
        }

        if (!name || !email || !message) {
            return res.status(400).json({ ok: false, error: 'Name, email, and message are required.' });
        }

        if (!EMAIL_PATTERN.test(email)) {
            return res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
        }

        if (rateLimiter.isLimited(req.ip)) {
            return res.status(429).json({ ok: false, error: 'Too many submissions. Please try again later.' });
        }

        if (!mailClient.isConfigured) {
            console.error('Contact form submitted but email is not configured (EMAIL_USER / EMAIL_APP_PASSWORD missing).');
            return res.status(500).json({ ok: false, error: SEND_FAILED });
        }

        try {
            await mailClient.sendToOwner({
                fromName: 'Website contact form',
                replyTo: email,
                subject: `New inquiry from ${name}`,
                text: [
                    `Name: ${name}`,
                    `Email: ${email}`,
                    dates ? `Dates: ${dates}` : null,
                    '',
                    message,
                ].filter((line) => line !== null).join('\n'),
            });

            res.json({ ok: true });
        } catch (err) {
            console.error('Failed to send contact form email:', err.message);
            res.status(500).json({ ok: false, error: SEND_FAILED });
        }
    }

    return { postContact };
}

module.exports = { createContactHandlers };
