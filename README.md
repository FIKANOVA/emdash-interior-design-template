# Interior design template for EmDash

An editorial interior-design starter by **Gridnara**, a brand by Fikanova Limited. Tavren Fold Studio is the fictional demonstration studio.

**[Live demo](https://tavren-fold.templates.fikanova.com)** · **[Template page](https://templates.fikanova.com/tavren-fold)** · MIT licence

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/FIKANOVA/emdash-interior-design-template)

![Tavren Fold home page on desktop and phone](docs/screenshot.webp)

## Quick start

1. Select **Deploy to Cloudflare** above. Cloudflare copies the repository to your GitHub account and creates the Worker, D1 database, R2 bucket and KV namespace for you.
2. Open `https://<your-worker>/_emdash/admin` and finish setup with a passkey. Choose whether to load the sample content. The first visit after deploying can take up to a minute while the database is set up.
3. Replace the sample studio, projects and images with your own in the EmDash admin.

It runs on the Workers Free plan. We deployed v1.0.0 to a Free account, set it up, published edits and uploaded images without hitting a limit. Free allows 100,000 requests a day and 10 ms of CPU per request; if your site outgrows that, Workers Paid ($5 a month per account) lifts both. D1, R2, KV and image resizing for a small studio site stay within the included allowances.

Built with Astro and EmDash CMS on Cloudflare Workers, D1, R2 and KV. It includes editable pages, services and projects, a project gallery, optional sample content and a showroom that loads on request.

## Requirements and setup

Node 24+, pnpm 11.9.0. Tested with Astro 7.4.14 and EmDash 1.7.1; the lockfile pins dependencies.

```bash
pnpm install --frozen-lockfile
pnpm dev --port 4329
```

Open `http://127.0.0.1:4329/_emdash/admin` and complete setup, choosing whether to include sample content. Alternatively, with the local server running:

```bash
pnpm run setup
# To start an empty installation instead:
pnpm run setup -- --no-samples
```

The setup script uses EmDash's development-only loopback endpoint and keeps local CLI authentication in ignored `.test-state/`. Hosted installations use the native passkey wizard.

Sample mode includes six page records, three services and two fictional projects. Without samples, the navigation pages still render usable shells and empty states. Builds do not reset CMS content.

## Customise your studio

- In EmDash Settings, edit the title, tagline, logo, favicon and social links. The logo updates the full header, compact header and footer.
- Edit the Home heading, primary menu, services and projects through EmDash. Prose uses Portable Text.
- Replace the bundled fictional imagery with your own media. All sample media references resolve locally without another site's CMS.
- Set an optional same-origin `.glb` model and poster for Showroom. The viewer and model load after **Explore room**; the poster remains usable if no model is supplied or loading fails.

The bundled Cormorant Garamond and Manrope fonts are self-hosted. CMS administration uses system fonts, so builds do not require a remote font download. See [asset credits](ASSET-CREDITS.md) and [third-party notices](THIRD_PARTY_NOTICES.md). The source and Fikanova's original assets are MIT-licensed; see [`LICENSE`](LICENSE).

## Enquiries

Enquiries are disabled by default. The server rejects direct submissions before reading their body or touching storage. No email or webhook forwarding is implemented.

For your own installation, create a separate private D1 database, apply `migrations/0001_enquiries.sql`, bind it as `ENQUIRIES`, and explicitly set both `DEMO_MODE="false"` and `ENQUIRIES_ENABLED="true"`. The CMS database cannot enable enquiry storage. Supply your contact details and privacy information before collecting enquiries. Keep enquiries disabled on a demonstration site.

## Cloudflare deployment

`wrangler.jsonc` names the D1 database, R2 bucket and KV namespace without account-specific IDs. The Deploy button and `wrangler deploy` create them on first deploy; to use existing resources, add their IDs. Keep secrets in Cloudflare and ignored local `.dev.vars` files.

For an isolated private preview:

1. Copy `wrangler.jsonc` to ignored `wrangler.preview.json` and set your own account, Worker name and resource identifiers.
2. Set `PRIVATE_PREVIEW="true"`. Store `PREVIEW_AUTH` using Wrangler secrets as base64 of a fresh `username:password`; keep the value out of Git.
3. Build and prepare the built Worker configuration:

```bash
pnpm build
node scripts/preview-config.mjs
pnpm exec wrangler deploy --dry-run --config dist/server/wrangler.preview.json
```

Deploy the preview through your reviewed deployment process. The included manual preview workflow uses a protected `preview` environment with resource metadata in repository variables and credentials in secrets. Complete native CMS setup while access is protected. Use an approved CI process for production deployment.

Public pages use a bounded 60-second in-Worker cache after the private access gate. Other Worker isolates may retain edits until that short TTL expires. Resized images (`/_image`) are cached at the Cloudflare edge for 24 hours, so a deleted or replaced image can stay reachable at its old resized address for up to a day. Admin, API and enquiry routes have no page-cache rule. Local development uses image passthrough; production uses Cloudflare Images.

## Checks

```bash
pnpm seed:validate
pnpm validate
pnpm test
pnpm build
```

Public pages use Astro, CSS and vanilla JavaScript. React is reserved for EmDash administration.
