// Client for sending email through your own account via Nodemailer.

const nodemailer = require('nodemailer');

// use SMTP host/port to configure icloud and outlook for NodeMailer.
const PROVIDER_SMTP_SETTINGS = {
    icloud: { host: 'smtp.mail.me.com', port: 587, secure: false },
    outlook: { host: 'smtp.office365.com', port: 587, secure: false },
};

function createTransporter({ provider, user, appPassword, customHost, customPort, customSecure }) {
    if (!user || !appPassword) {
        console.warn('Warning: EMAIL_USER / EMAIL_APP_PASSWORD not set — the contact form will not be able to send email.');
        return null;
    }

    if (provider === 'gmail') {
        return nodemailer.createTransport({
            service: 'gmail',
            auth: { user, pass: appPassword },
        });
    }

    if (PROVIDER_SMTP_SETTINGS[provider]) {
        return nodemailer.createTransport({
            ...PROVIDER_SMTP_SETTINGS[provider],
            auth: { user, pass: appPassword },
        });
    }

    if (provider === 'custom') {
        return nodemailer.createTransport({
            host: customHost,
            port: customPort,
            secure: customSecure,
            auth: { user, pass: appPassword },
        });
    }

    console.error(`Unknown EMAIL_PROVIDER "${provider}". Use gmail, icloud, outlook, or custom.`);
    return null;
}

/**
 * Creates a mail client that sends to the configured owner address.
 *
 * @param emailConfig - EMAIL from config
 * @returns {{isConfigured: boolean, sendToOwner: function}}
 */
function createMailClient(emailConfig) {
    const transporter = createTransporter(emailConfig);

    return {
        isConfigured: Boolean(transporter),

        async sendToOwner({ fromName, replyTo, subject, text }) {
            if (!transporter) {
                throw new Error('Email is not configured (EMAIL_USER / EMAIL_APP_PASSWORD missing).');
            }
            await transporter.sendMail({
                from: `"${fromName}" <${emailConfig.user}>`,
                to: emailConfig.toAddress,
                replyTo,
                subject,
                text,
            });
        },
    };
}

module.exports = { createMailClient };
