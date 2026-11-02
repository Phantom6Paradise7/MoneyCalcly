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

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## IndexNow (faster indexing on Bing and other engines)

After a deploy that adds or changes pages, tell IndexNow which URLs changed:

```bash
npm run indexnow -- /loans/new-tool-calculator /loans   # only the new or updated pages
npm run indexnow                                       # every page in the sitemap
npm run indexnow -- --dry-run                          # show the URLs, send nothing
```

- Run it **after** the deploy is live: the script first checks that
  `https://clearmoneycalcs.com/<key>.txt` returns the key (`INDEXNOW_KEY` in `lib/site.ts`,
  file in `public/`) and stops if it doesn't.
- Submit only new or changed URLs. Don't resubmit unchanged pages repeatedly; that can lead to
  `429 Too many requests`.
- The full list comes from the same registry as `app/sitemap.ts`, and a test keeps them identical.
- Google doesn't use IndexNow; submit `sitemap.xml` in Google Search Console instead.
