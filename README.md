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

## Learn More

See the [Next.js documentation](https://nextjs.org/docs) for framework guidance.
