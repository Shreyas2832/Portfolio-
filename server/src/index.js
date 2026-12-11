import { createApp } from './app.js';
import { env, isAuthConfigured, isSmtpConfigured } from './config/env.js';

const app = createApp();

app.listen(env.port, () => {
  console.log(`Portfolio API server running on http://localhost:${env.port}`);
  if (!isAuthConfigured()) {
    console.warn(
      '[Notice] Admin authentication not yet configured. Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH in server/.env.'
    );
  }
  if (!isSmtpConfigured()) {
    console.info(
      '[Info] SMTP email delivery is not configured. Contact form will display direct email fallback.'
    );
  }
});
