# Wayland’s Travel Calendar

![Wayland’s Travel Calendar sharing card](public/og.png)

A shareable, Apple Calendar-inspired web view of a private TripIt calendar feed. It supports Year, Month, Week, and Day views, adapts to phones and desktops, and displays event times in each visitor’s local timezone.

The default **Trips** view follows TripIt’s card-list and itinerary-timeline pattern. Browse upcoming or past trips, search titles and locations, and open a trip to see dated plans. All-day events provide the trip summaries. Timed plans use TripIt’s actual trip membership, retained as an opaque hash of the owning trip identifier. Each plan appears in only one trip, so hotel check-in and check-out stay in their TripIt trip even on shared travel dates. **Other Plans** keeps plans with missing or unavailable trip membership accessible rather than guessing their owner from dates. Grouping does not change with the visitor’s timezone; displayed times still use their local timezone.

## How it works

The browser never receives the private TripIt feed URL. A GitHub Actions workflow downloads the feed using the encrypted `TRIPIT_ICAL_URL` repository secret, parses it at build time, removes private fields, and deploys a static site to GitHub Pages.

The sanitizer writes matching `calendar-data.json` and `calendar-data-v2.json` files when building the production endpoint. The app loads the versioned filename so an older GitHub Pages cache cannot omit the newly required trip membership. Both checked-in files contain only the same fictional sample itinerary.

Only these fields are published:

- Event title
- Start and end
- All-day status
- Location
- Opaque event and trip grouping IDs

The ICS `DESCRIPTION`, `GEO`, `URL`, and `UID` fields and the private feed URL are excluded. Event titles and locations are published as supplied by TripIt, so those fields should still be reviewed for anything you do not want to share. The resulting calendar is public to anyone who has the website address.

To limit historical exposure and runaway recurrence expansion, the published window includes events that overlap the previous three years through the next eight years.

## Local development

Requirements: Node.js 22 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

The checked-in `public/calendar-data.json` contains a fictional preview itinerary. To test a local ICS file without committing private data:

```bash
pnpm calendar:build -- --input /path/to/calendar.ics --output public/calendar-data.json
```

Restore the preview file before committing, or keep the generated file out of the commit.

## Production deployment

The application source lives in [`chinwayland/travel-calendar`](https://github.com/chinwayland/travel-calendar), while the custom domain is served by [`chinwayland/waylandchin.com`](https://github.com/chinwayland/waylandchin.com). The personal-site repository’s Pages workflow checks out this repository, builds the calendar with a `/travel-calendar` base path, and publishes it alongside the existing website.

The production workflow:

1. Reads `TRIPIT_ICAL_URL` from the `waylandchin.com` repository’s encrypted Actions secrets.
2. Downloads and sanitizes the feed in the GitHub Actions runner.
3. Builds this static application and installs it at `/travel-calendar/` in the personal-site artifact.
4. Deploys the combined artifact to GitHub Pages when Cloudflare triggers it every 15 minutes, on website changes, and on manual runs.

The live calendar is available at:

[`https://waylandchin.com/travel-calendar/`](https://waylandchin.com/travel-calendar/)

Do not add a `CNAME` file to this source repository. The custom-domain configuration remains in the personal-site repository. This repository’s workflow is retained for testing and source-repository Pages deployments on pushes or manual runs; the scheduled production refresh is owned only by `waylandchin.com`.

The external Cloudflare scheduler is active and replaces GitHub’s native cron trigger, removing the 60-day repository-inactivity dependency. It uses a dedicated repository-scoped Actions token stored as a Cloudflare secret. An expired or revoked token must be replaced. See [scheduler operation and setup](scheduler/README.md).

## Security note

A TripIt private feed URL is a bearer credential: anyone who has it can read the feed. If it has been posted anywhere unintended, reset the calendar-feed URL in TripIt and replace the GitHub Actions secret. Never commit the URL or an original `.ics` download.

## Production checks

```bash
pnpm test

NEXT_PUBLIC_BASE_PATH=/travel-calendar \
NEXT_PUBLIC_SITE_URL=https://waylandchin.com/travel-calendar \
pnpm build

NEXT_PUBLIC_BASE_PATH=/travel-calendar pnpm pages:prepare
```

`pages:prepare` verifies every generated asset referenced by the HTML and creates the `.nojekyll` marker required for GitHub Pages.

# Destination photos

Trip cards and itineraries use locally hosted, freely licensed destination photos from Wikimedia Commons. `scripts/build-destination-photos.mjs` runs before each production build, keeps the checked-in selections, and looks up photos for new trip titles. It uses geographically identified Wikipedia articles rather than unrestricted image search. Known ambiguous destinations are mapped in `scripts/destination-overrides.json` (for example, Hengdian to Hengdian World Studios). Trip-name matching intentionally takes priority over location because TripIt sometimes labels small towns with their parent city.

Photos and attribution are stored in `public/destination-photos/`; the itinerary links to the original Commons file with photographer, license, and cropping notice. Existing destinations require no image-service calls. New photos discovered during a build are included in that release; commit their assets and index to retain the selection across clean builds. Missing or failed photos use the original suitcase without preventing feed updates. No API key or paid image service is required. Multi-city trips currently use one representative destination, specified by the override file.

## Elite Status Collection

The **Elite Status** tab is available at [waylandchin.com/travel/?view=status](https://waylandchin.com/travel/?view=status). Edit `app/elite-status.json` to update it:

- Set `updated` to the date the collection was reviewed (YYYY-MM-DD).
- Edit or add entries under `hotels`, `airlines`, and `rentals`; give each a unique stable `id`, a public `program`, a `tier`, and a `tone` (navy, titanium, diamond, blue, black, platinum, silver, red, green, orange).
- Airline entries also have `alliance` (star, oneworld, skyteam, or omit for unaffiliated), `allianceTier`, and `allianceRank` (1 for entry-level alliance elite, 2 for the next tier, 3 for oneworld Emerald). The collection computes its counts and coverage from the entries.
- `otherHotels` contains lower/basic or unclassified membership tiers that are not counted as elite. Do not duplicate hotel brands sharing the same loyalty program.
- Append recorded milestones or prior tiers to `history`, newest first. Do not invent exact qualification or expiry dates.
- Use only public-facing program and tier information; never include membership numbers, account balances, barcodes, login data, or itinerary information.

The cards are independent of the TripIt feed. Changes are published through the existing personal-site Pages workflow. The status view is shareable through the `view=status` query parameter.
