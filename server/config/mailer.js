const nodemailer = require('nodemailer');

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter = null;
if (isSmtpConfigured()) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

const sendEmail = async ({ to, subject, html, text }) => {
  const from = process.env.EMAIL_FROM || 'CareerAI <noreply@careerai.app>';

  if (transporter) {
    try {
      const info = await transporter.sendMail({ from, to, subject, html, text });
      return { sent: true, mode: 'smtp', messageId: info.messageId };
    } catch (error) {
      console.error('SMTP email send failed:', error.message);
      return { sent: false, mode: 'smtp', error: error.message };
    }
  }

  // Safe local/demo mode logging when SMTP credentials are not configured
  console.log(`[Email Demo Mode] To: ${to} | Subject: ${subject}`);
  return { sent: true, mode: 'demo' };
};

module.exports = { sendEmail, isSmtpConfigured };
