Use this short prompt to collect what the scanner needs for an authenticated run.

Credentials are stored in `.env` at the project root (gitignored).

```text
App base URL: $APP_BASE_URL
Login URL: $APP_LOGIN_URL
Username or email: $APP_LOGIN_EMAIL
Password: $APP_LOGIN_PASSWORD
Optional MFA or OTP notes:
Select tenant '$APP_TENANT'
```

To use in playwright-cli flows, read the env vars before filling forms:
```bash
source .env
playwright-cli fill <email-ref> "$APP_LOGIN_EMAIL"
playwright-cli fill <password-ref> "$APP_LOGIN_PASSWORD"
```
