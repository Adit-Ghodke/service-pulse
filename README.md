# Service operations dashboard

**[Open the live ServicePulse dashboard](https://service-pulse-smoky.vercel.app/)**

An operations lead has ten minutes to decide which of eight services to investigate. This dashboard ranks changes in reliability and shows the daily records behind each recommendation.

![October 24–30 dashboard showing Search first, the three traffic metrics and all eight service rows](docs/dashboard.jpg)

**Investigate Search first.** During October 24–30, 2026, Search accounted for 42,156 of 62,655 errors (67.3%). Its error rate rose from 0.84% to 2.70% while traffic fell 2.6%. Start with logs and deployment history around the increase. The snapshot cannot establish the cause.

## Quick start

Use npm with Node.js **20.19+ (20.x), 22.12+ (22.x), or 24.x**. From the cloned repository root, run

```sh
npm run demo
```

The command installs dependencies using the lockfile, checks TypeScript, builds the page and server, then starts Express. The first install needs npm registry access.

**Open the URL printed in the terminal.** It defaults to [http://127.0.0.1:3000](http://127.0.0.1:3000/). If that port is busy, the demo picks a free local port. Append `/api/usage` for the read-only API. Stop with Ctrl+C.

Running `npm run demo` again reuses installed packages. Use `npm start` to skip installation and reuse the build. An explicit `PORT` setting requires that port to be available.

## Vercel

Import the repository root with the Vite preset, build command `npm run build` and output directory `dist`. Vercel serves the page and runs [the API function](api/usage.ts) separately. Check `/api/usage` on the deployed domain for JSON with eight services and 239 records.

## Check the evidence

1. **View Search** keeps the reporting dates and opens daily figures. Average daily P95 rose from 331 ms to 1,059 ms. Select October 30 alone to verify 9,911 errors in 276,439 requests (3.59%).
2. Choose **Web Gateway** for October 19. No record is confirmed. **Show all services** reveals the partial totals.
3. Choose **All 30 days** to see why earlier history matters. **Data quality** lists all six issues across the file. **Reset** restores the latest week.

## How the ranking works

Compare each service with the immediately preceding period of equal length. Both periods need every day and positive total traffic. Divide total errors by total requests before rounding. Search rose 1.85 percentage points using unrounded rates.

Flag increases of at least **0.50 percentage points** with **100 or more current errors**. These provisional thresholds screen out small changes and low volumes. Rank by error count, then rate increase, then name. Error share always uses all reported services for the selected dates, even when focused on one.

## Data decisions

The [cleaner](server/clean.ts) expects one row per service per day. Of 241 inputs, 239 of 240 expected service-days are confirmed.

- Remove the exact October 12 duplicate before matching names. Keep the canonical October 19 `payments-api` record and set aside the conflicting `Payments-API` entry. Assigning it to Web Gateway would be guesswork.
- Retain traffic for two missing latency readings and an unexplained −$130.28 cost. Compare average daily P95 only with full measurements. A true multi-day P95 requires finer-grained data.

## Implementation and checks

| Choice | Reason |
| --- | --- |
| Express | Reads one fixed local file at startup and serves the API and built page together. |
| React and TypeScript | One applied filter drives the [calculations](src/metrics.ts), table and chart. The sample fits in one response. |
| Plain CSS and SVG | Responsive tables and charts without additional packages. |
| Vitest | Tests the cleaner, metrics, rendered recommendation and HTTP responses. |

Run `npm test` for 21 checks and `npm run build` to type-check and rebuild both bundles. For frontend development, run `npm run dev` alongside the demo. Vite defaults to port 5173 and proxies API requests to port 3000. For automatic API restarts on Node 22.18+ or 24, use `npm run dev:api` in place of the demo after setup.

Windows compatibility checks cover Node 20.19.0, 22.12.0 and 24.12.0. Browser checks covered desktop and mobile widths, keyboard search, invalid dates, missing data and recovery after a failed request.

## Review and next improvement

Codex assisted with implementation and testing. Review caught an incorrect assumption in the generated explanation. A rising rate can accompany fewer errors when traffic drops. The [regression test](tests/priority.test.tsx) reproduces that case and checks the displayed wording.

The service list is fixed to this sample. Stable service IDs and unique daily record keys would let the data producer resolve conflicting labels reliably.
