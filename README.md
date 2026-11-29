# Coy Discover

![Coy Discover homepage preview](public/homepage.png)

A responsive people-discovery app built for the Coy assignment. Browse profiles one at a time, like or pass, and see mutual matches.

## Features

- Coy-branded landing page and responsive Home, Discover, and Matches navigation
- Swipe or use Like/Pass controls to save profile decisions
- Match celebration and a page for mutual matches
- Loading, error, and empty states

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Prisma, PostgreSQL, Framer Motion, and Lucide React.

## Setup

Requires pnpm and a PostgreSQL database.

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create a `.env` file in the project root and set your database connection:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
   ```

3. Apply the database migration and load sample profiles:

   ```bash
   pnpm exec prisma migrate dev
   pnpm exec prisma db seed
   ```

4. Start the development server:

   ```bash
   pnpm dev
   ```

Run `pnpm lint` and `pnpm build` to check the project.

---

Coy team, I genuinely enjoyed building this project. I would love the opportunity to work with you, and I hope you will consider selecting me. Thank you for taking the time to review it.
