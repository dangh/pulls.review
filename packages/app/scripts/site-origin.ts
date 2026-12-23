import process from 'node:process'

export const UPSTREAM_ORIGIN = 'https://pulls.review'

/** Where this build will be served: `PR_SITE_ORIGIN=https://review.example.com pnpm build` to self-host. */
export const siteOrigin = new URL(process.env.PR_SITE_ORIGIN || UPSTREAM_ORIGIN).origin
