# chart-pulse

Every night, Israel's musical taste disappears.

Spotify shows you today's chart. Shazam shows you this week's. Apple Music shows you right now. Nobody keeps yesterday. chart-pulse does: a nightly archiver that captures what Israel is actually listening to - and a one-page site that turns the archive into a story.

## What it does

- **Blended Top-50** - one chart that merges Spotify, Shazam, and Apple Music into a single ranking. Not three tabs. One story.
- **Movement, not just position** - week-over-week risers and droppers, the week's biggest jump as a hero card, new entries, and the songs that refuse to leave.
- **Song pages** - pick any song and see its whole life: rank history, peak, weeks on chart, streams where available.
- **An archive nobody else has** - every night the raw snapshot and the normalized rows are stored. The history starts accumulating from day one and can't be recovered retroactively. Every day without a sync is data lost forever - so the sync runs first, the page second.

## Data sources

| Source | Route | Auth |
|---|---|---|
| Apple Music Israel | Official public RSS feed, top 100 | None |
| Shazam Israel | Unofficial CSV export, top 200 | None |
| Spotify Israel | kworb.net daily/weekly tables | None |

Free, public routes only. One polite fetch per source per day, no hammering, no retry storms. If a source changes shape, the sync fails loudly and keeps yesterday's data - it never fabricates.

## Architecture

- **Vercel Cron** runs the nightly sync: fetch, normalize, store.
- **Vercel Postgres** holds the normalized rows (idempotent upserts keyed on source, date, song).
- **Vercel Blob** keeps the raw snapshots, exactly as fetched.
- **The page** reads only from Postgres. Hebrew RTL, dark, mobile-first.

The unglamorous hard part is song identity: the same track appears as "יש לי סוד", "Yesh Li Sod", and "Yesh Li Sod (feat. ...)" across sources. A normalization layer (lowercasing, feat./remix stripping, Hebrew/Latin handling) matches them, and logs what it can't instead of silently merging the wrong songs.

## Screenshots

(coming soon - the page ships after the sync proves itself on real data)

## Roadmap

- More countries (the name is country-agnostic on purpose)
- Weekly and yearly retrospectives from the accumulated archive
- Artist-level views

## Running it yourself

You need a Vercel project with Postgres and Blob enabled, and three environment variables (`CRON_SECRET` plus the storage credentials Vercel provides). The cron runs once per night; the design assumes one fetch per source per day, which fits comfortably in free-tier limits.

## License

MIT
