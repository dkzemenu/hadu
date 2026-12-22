# hadu

HADU Electro-Mechanical Engineering company website built with Next.js, TypeScript, and Tailwind CSS.
# hadu

## Local development

```bash
cp .env.example .env   # fill in DATABASE_URL and PAYLOAD_SECRET
npm install
npm run dev            # site: http://localhost:3000, admin: http://localhost:3000/admin
npm run cms:seed       # optional: load the starter content from data/*.ts
```

In development Payload syncs the database schema automatically. After changing collections
in `payload.config.js`, create a migration so production gets the change:

```bash
npm run cms:migrate:create -- <short-name>
npm run cms:generate:types
```

## Deploying to AletCloud

The repository includes a `Dockerfile`; AletCloud App hosting builds with it automatically.

1. **Database:** create a managed Postgres database (or use Supabase) and copy its connection string.
2. **Storage:** create an S3 bucket (object storage at `s3.aletcloud.com`) with an access key, so
   admin uploads survive redeploys.
3. **App:** create an app from this GitHub repository (Ultra 1 GB plan or larger; the Next.js
   build needs the memory). The container listens on port `3000`.
4. **Environment:** in the app's Environment tab set the variables from `.env.example`:
   `DATABASE_URL`, `PAYLOAD_SECRET` (`openssl rand -hex 32`), `NEXT_PUBLIC_SERVER_URL`, the
   `S3_*` values, and `DATABASE_SSL=false` if the database has no TLS.
5. **Deploy.** Database migrations run automatically when the app starts.
6. Open `/admin` and create the first admin user, then load content: either enter it in the
   admin, or run `npm run cms:seed` once from your computer with `DATABASE_URL` pointing at the
   production database.
7. **Domain:** add your domain in AletCloud and create the DNS records it shows at your registrar.

Contact form submissions are stored under **Inquiries** in the admin.

Test the production image locally:

```bash
docker build -t hadu .
docker run -p 3000:3000 --env-file .env hadu
```
