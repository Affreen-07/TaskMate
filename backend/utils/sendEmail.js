
const { BrevoClient } = require('@getbrevo/brevo');

const brevo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY
});

const sendEmail = async ({ to, subject, htmlContent }) => {
     console.log(
    'Brevo sender email configured:',
    process.env.BREVO_SENDER_EMAIL ? 'YES' : 'NO'
);
    try {
        const result = await brevo.transactionalEmails.sendTransacEmail({
            sender: {
                name: 'TaskMate',
                email: process.env.BREVO_SENDER_EMAIL
            },
            to: [{ email: to }],
            subject,
            htmlContent
        });

        console.log('Email sent successfully:', result.messageId);

        return result;
    } catch (error) {
        console.error('Brevo email error:', error.message);
        throw error;
    }
};

module.exports = sendEmail;
