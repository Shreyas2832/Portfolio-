import nodemailer from 'nodemailer';
import { env, isSmtpConfigured } from '../config/env.js';

export async function sendContactEmail({ name, email, message }) {
  if (!isSmtpConfigured()) {
    const err = new Error(
      'Email delivery service (SMTP) is not configured on the server. Please use the direct email link instead.'
    );
    err.statusCode = 503;
    err.code = 'SMTP_NOT_CONFIGURED';
    throw err;
  }

  const transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });

  const fromAddress = env.smtp.from || env.smtp.user;

  await transporter.sendMail({
    from: fromAddress,
    to: env.smtp.receiverEmail,
    replyTo: `${name} <${email}>`,
    subject: `[Portfolio Contact] Message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    html: `
      <div style="font-family: sans-serif; line-height: 1.6; color: #0f172a;">
        <h2>New Portfolio Inquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
        <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
      </div>
    `,
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
