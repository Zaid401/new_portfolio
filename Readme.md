# Lakshay Saxena

Next.js App Router portfolio with TypeScript, GSAP ScrollTrigger, Lucide icons and locally bundled Anton, Caveat and Manrope fonts.

Run `npm ci` and `npm run dev` to start a local preview. Run `npm run check` and `npm run build` before deploying. Use `npm start` to serve the production build.

Edit services, FAQs and social profiles in `content/portfolio.ts`. Project banners, links, workflow steps and enquiry briefs are configured in `content/projects.ts`. 

## Private workspace

The contact form saves to the enquiry inbox. Sign in at the path given by ADMIN_SLUG in .env.local. Keep that file and all database files private. Sessions expire after eight hours. Rotating APP_SECRET invalidates all sessions.

Local development stores records in portfolio.db. Back up this file before moving machines. On Vercel, configure a persistent Turso database with TURSO_DATABASE_URL and TURSO_AUTH_TOKEN. Tables are created automatically. Local data stays local.

Set ADMIN_EMAIL (lowercase), ADMIN_SLUG (random single path segment), ADMIN_HASH and APP_SECRET (32 random bytes in hex) as server environment variables. Generate a fresh ADMIN_HASH before deployment by running the following from PowerShell. Use a password manager to keep the new password.

```powershell
$secret = Read-Host 'New password' -AsSecureString
$env:NEW_PASSWORD = [System.Net.NetworkCredential]::new('', $secret).Password
try {
  node -e "const c=require('crypto'),s=c.randomBytes(16).toString('hex'); console.log(s+':'+c.scryptSync(process.env.NEW_PASSWORD,s,64,{N:131072,maxmem:268435456}).toString('hex'))"
} finally {
  Remove-Item Env:NEW_PASSWORD
}
```

## Reporting

Site activity counts anonymous browser tab sessions, page views and control clicks with the first campaign source or referring host. It excludes the private workspace and form values. Rankings show the top 100 groups. Totals use India time. Figures can include bots and exclude blocked requests.

On Vercel enable Web Analytics and Speed Insights and expose the VERCEL_PROJECT_ID system variable. Configure two project-specific JSON array drains pointing at https://YOUR-DOMAIN/api/drain. Set ANALYTICS_DRAIN_SECRET and SPEED_DRAIN_SECRET to their respective signature secrets and redeploy. See https://vercel.com/docs/drains/reference/analytics and https://vercel.com/docs/drains/reference/speed-insights for plan requirements. Speed Insights drains require Speed Insights Plus. The dashboard separates device counts from site sessions. No historical backfill is performed.
