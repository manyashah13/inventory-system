const nodemailer = require('nodemailer');

const hasSmtpConfig = () => (
  process.env.SMTP_HOST &&
  process.env.SMTP_PORT &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASS
);

const sendEmail = async ({ to, subject, html, text }) => {
  if (!hasSmtpConfig()) {
    console.warn('SMTP is not configured. Email content for development:');
    console.warn(`To: ${to}`);
    console.warn(`Subject: ${subject}`);
    console.warn(text || html);
    return { skipped: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const fromAddress = process.env.EMAIL_FROM && !process.env.EMAIL_FROM.includes('.local')
    ? process.env.EMAIL_FROM
    : process.env.SMTP_USER;

  return transporter.sendMail({
    from: fromAddress,
    to,
    subject,
    text,
    html
  });
};

module.exports = sendEmail;
