# Service operations

A daily dashboard for deciding which of eight services to investigate first. It works locally with the supplied October 2026 snapshot.

**Start with Search.** During October 24–30, Search recorded 42,156 errors, up from 13,495 the week before. Traffic fell 2.6% while the error rate rose from 0.84% to 2.70%. Check Search logs and deployments around the rise. Daily aggregates alone cannot establish the cause.

## Run locally

Use Node.js 24 with npm. Tested on Windows with Node 24.12.0 and npm 11.7.0. From the repository root, run

```sh
npm run demo
```

This installs locked dependencies with `npm ci`, checks TypeScript, builds the client and starts Express. The first install requires access to npm. Open [the dashboard](http://127.0.0.1:3000/) or [the JSON response](http://127.0.0.1:3000/api/usage). Stop with Ctrl+C. Use `npm start` to reuse the build. Set `PORT` if 3000 is busy.

For development, start `npm run dev:api` and `npm run dev` in separate terminals. Vite serves the page on port 5173 by default and proxies /api to port 3000.

## Check the evidence

1. Select **View Search**. Open the date control and set both dates to October 30. The daily row shows 9,911 errors in 276,439 requests, or 3.59%.
2. Choose **Web Gateway** for October 19 to see an unconfirmed day. Choose **Show all services** for the partial totals.
3. Choose **All 30 days** to see the whole file without a prior period. **Data quality** explains the source rows and exclusions across the entire file. **Reset** returns to the latest week.

## Calculation and data decisions

Express reads only `data/service-usage.json` at startup. The read-only API returns the cleaned records, service names, date boundaries, coverage and diagnostics. React applies one set of filters to this small response. All calculations are ordinary TypeScript. The inline SVG chart uses the same daily figures as the table.

- Error rate is total errors divided by total requests. Zero traffic gives an unavailable rate. Calculations use unrounded values, so the increase for Search is 1.85 percentage points even though the rounded endpoints differ by 1.86.
- Each service needs a record for every day and positive total requests in each of two adjacent, equal periods. A rise of at least 0.50 percentage points with at least 100 current errors flags a service. These provisional thresholds reduce small and low-volume alerts. Rank by current errors, then rate increase, then name. Seven services qualify for comparison in the latest week.
- The sample follows a one-row-per-service-per-day pattern. Of 241 input rows, 239 are confirmed out of 240 expected service-days. Remove the exact October 12 duplicate before matching names. On October 19, retain the exact payments-api entry and exclude the competing Payments-API entry. Its label cannot establish that it belongs to Web Gateway, which has a gap that day.
- Two missing latency values and an unexplained negative Search cost of −$130.28 leave traffic intact. Valid costs use integer cents. The service table uses the last selected day's P95. A true multi-day percentile requires more granular data.

## Verification and limitations

Run `npm test` for 13 checks covering validation, conflicts, missing metrics, coverage, weighted rates, zero denominators, ranking, inclusive periods, sample totals and HTTP failure handling. Run `npm run build` for strict type checking and the production bundle.

Browser checks covered laptop and phone layouts, service selection, search, reset, invalid ranges, incomplete history and the missing gateway day.

Codex helped implement the API, dashboard and tests. A key review decision was to resolve exact duplicate records before normalising names. Merging case variants immediately would silently inflate October 19 Payments traffic.

The service list is fixed to this sample. Multiple regions per service-day would require a different grouping key. The first improvement would be to request stable service IDs and unique daily record IDs from the data producer so the ambiguous day can be reconciled.
