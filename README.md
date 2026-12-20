# SecureAuth Starter

A TypeScript starter for email and password authentication. The Next.js app handles sign-in, registration, recovery and account management. An Express API verifies credentials, manages server-side sessions and checks permissions on every protected route.

![SecureAuth sign-in form with the fingerprint and keyhole illustration](apps/web/src/assets/01-Sign-in.png)

[Run locally](#run-locally) · [Try the flows](#try-the-flows) · [Screens](#screens) · [How authentication works](#how-authentication-works) · [Checks](#checks)

## Run locally

Use Node.js 20.19+ on the 20.x line or Node.js 22.12+, npm 10+ and Docker Compose. Run the commands from the repository root. Compose starts PostgreSQL 16 and Redis 7. The API and web app run on the host.

### 1. Install dependencies and configure the apps

```sh
npm ci
cp -n apps/api/.env.example apps/api/.env
cp -n apps/web/.env.example apps/web/.env.local
```

<details>
<summary>PowerShell setup</summary>

```powershell
npm ci
if (!(Test-Path apps/api/.env)) {
  Copy-Item apps/api/.env.example apps/api/.env
}
if (!(Test-Path apps/web/.env.local)) {
  Copy-Item apps/web/.env.example apps/web/.env.local
}
```

</details>

In `apps/api/.env`, set a private `SESSION_SECRET` of at least 32 characters and choose local values for `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Use a password of at least 12 characters. The [API example](apps/api/.env.example) lists the database, Redis, session and rate limit settings.

Keep `WEB_ORIGIN` set to `http://localhost:3000` and `NEXT_PUBLIC_API_URL` in [the web configuration](apps/web/.env.example) set to `http://localhost:4000`. Use the same hostname in the browser. Mixing `localhost` and `127.0.0.1` can break cookie and origin checks.

### 2. Prepare a local database

```sh
docker compose up -d postgres redis
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

The [seed script](apps/api/prisma/seed.ts) creates a verified administrator. Running it again resets the password and role of the account matching `ADMIN_EMAIL`. Use a dedicated development database.

### 3. Start both apps

Run each command in a separate terminal.

```sh
npm run dev -w apps/api
```

```sh
npm run dev -w apps/web
```

Open [SecureAuth](http://localhost:3000). The [API health endpoint](http://localhost:4000/health) confirms that Express is listening.

## Try the flows

1. **Register and verify.** Create an account, open **Dev mailbox** and follow the verification link. The account can now sign in. If you need a fresh link, use the resend option on the sign-in screen.
2. **Check access.** Sign in as the new user to view the account page. Open `/admin/users` directly and confirm that the API denies access. Sign out, then sign in with the seeded administrator to view users and recent audit events.
3. **Reset a password.** Choose **Forgot password?**, request a link and open it in the mailbox. Set a new password. The reset invalidates the account’s existing sessions. Sign in with the new password and confirm the old one fails.

The [development mailbox](http://localhost:3000/dev-mailbox) stores messages in API process memory. Restarting the API clears them. Keep the development server private because the mailbox contains live verification and reset links.

## Screens

The desktop and mobile captures use sample accounts. Select an image to inspect it at full size.

| Registration | Password recovery |
| --- | --- |
| ![Registration form with password requirements](apps/web/src/assets/02-Registration.png) | ![Password reset request](apps/web/src/assets/05-Recovery.png) |

| Account | Administration |
| --- | --- |
| ![Account details and session limits](apps/web/src/assets/03-Account.png) | ![Administrator view of user roles and audit events](apps/web/src/assets/04-Administration.png) |

### Mobile

| Sign in | Register | Account |
| --- | --- | --- |
| ![Mobile sign-in](apps/web/src/assets/Mobile-Sign-in.png) | ![Mobile registration](apps/web/src/assets/Mobile-Registration.png) | ![Mobile account overview](apps/web/src/assets/Mobile-Account.png) |

[Mobile password recovery](apps/web/src/assets/Mobile-Recovery.png) · [Mobile user management](apps/web/src/assets/Mobile-Admin.png)

## How authentication works

- **Credentials.** [Shared Zod schemas](packages/shared/src/index.ts) normalize email addresses and validate input. The API hashes passwords with Argon2id. Registration and recovery return generic responses to avoid disclosing whether an address is registered.
- **Sessions.** The [web client](apps/web/src/lib/api.ts) requests a CSRF token and includes it in the `x-csrf-token` header on writes. On sign-in, the API replaces the anonymous session and returns a fresh token. A signed, HTTP-only cookie identifies the session in Redis. The default idle and absolute limits are 30 minutes and 12 hours.
- **One-time links.** PostgreSQL holds token hashes and expiry times. [Verification links](apps/api/src/routes/auth.ts) expire after 24 hours and reset links after one hour. The API rejects expired or previously used links.
- **Authorization.** The API checks [session roles](apps/api/src/auth/middleware.ts) before listing users, changing roles or reading audit events. The [admin routes](apps/api/src/routes/admin.ts) record role changes. Roles are captured at sign-in, so an existing session can retain its previous permissions until sign-out or expiry.

PostgreSQL stores users, verification and reset records, and audit events. Redis holds sessions, rate limits and login throttling state. See the [Prisma schema](apps/api/prisma/schema.prisma) and [session store](apps/api/src/auth/session-store.ts) for the data model and expiry logic.

## Checks

After installing dependencies, run the same checks as [GitHub Actions](.github/workflows/ci.yml).

```sh
npm run prisma:generate
npm run lint
npm run typecheck
npm test
npm run audit
```

Run `npm run build -w apps/web` to check the production web build. The [API tests](apps/api/tests/auth.test.ts) use in-memory stores. The [web tests](apps/web/src/components/AuthPanel.test.tsx) cover CSRF handling, keyboard navigation and password visibility. Use the browser flows above to check a local PostgreSQL and Redis setup.

## Before production use

- Replace the in-memory mail service with a delivery provider. The API disables the mailbox endpoint in production. Set `NEXT_PUBLIC_DEV_MAILBOX=true` only when building a private local preview against a development API.
- Use HTTPS, restrict the allowed origin and review the proxy configuration before relying on IP-based limits. The API sets the cookie’s `Secure` flag in production.
- Keep secrets outside source control. Rotate the development credentials and define how active sessions should be revoked when administrators change roles.

## License

MIT License.
