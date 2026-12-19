# AIQ

## Getting Started

```bash
cp .env.example .env.local
npm install
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## Database

The app uses MongoDB through Mongoose. Set `MONGODB_URI` in `.env.local` to a
MongoDB Atlas URI or a local replica-set URI. Game completion uses multi-document
transactions, so standalone MongoDB servers are not supported. For a local
development database, start MongoDB with replica set `rs0` and initialize it
once with `rs.initiate()`.

Run `npm run db:seed` to load the curated questions and achievement catalog.

## Cloudflare deployment

The Worker is configured as `aiq-test` in `wrangler.jsonc`. Install dependencies
and deploy with `npm run deploy`; use `npm run preview` to test it locally in
the Cloudflare Workers runtime. If deploying through Cloudflare Workers Builds,
use `npm run deploy` as the deploy command rather than a generic
`npx wrangler deploy`.

Set `MONGODB_URI` and `AIQ_COOKIE_SECRET` as Cloudflare Worker secrets, not
plain-text variables. Set `NEXT_PUBLIC_SITE_URL` to the production origin in
the Cloudflare build environment. The Wrangler configuration preserves
dashboard-managed variables when deploying.

## Learn More

See the [Next.js documentation](https://nextjs.org/docs) for framework guidance.
