This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Claim credits API

`POST /api/credits/claim` converts a user's points balance into credits.

Request body:

```json
{ "accountId": "<Account.id>", "points": 250 }
```

Response:

```json
{ "claimId": "...", "pointsSpent": 200, "creditsAwarded": 2, "pointsBalance": 50, "creditsBalance": 2 }
```

Points convert at a fixed rate of `POINTS_PER_CREDIT` (100 points per credit, see
`src/app/api/credits/claim/route.ts`). Only whole credits are claimed — any remaining
points below the threshold stay on the account. The update is wrapped in a database
transaction and every claim is logged to the `CreditClaim` table for auditing.

### Database setup

This project uses [Prisma](https://www.prisma.io) with the `@prisma/adapter-pg` driver
adapter, configured for PostgreSQL in `prisma/schema.prisma`. Point `DATABASE_URL` in
`.env` at your database, then run:

```bash
npx prisma migrate dev
```

To use MySQL instead, change `datasource.provider` in `prisma/schema.prisma` to `"mysql"`
and swap the adapter in `src/lib/prisma.ts` for `@prisma/adapter-mariadb` (or your
preferred MySQL driver adapter).

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
