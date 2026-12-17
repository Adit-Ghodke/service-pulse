# ID8NXT | Service operations dashboard

**Build plan for Adit Ghodke** · Full-stack take-home · Target time 60 minutes

> **Which service should I investigate first this morning, and what changed?**
>
> Start with Search. From October 24–30 it recorded 42,156 errors, up from 13,495 the previous week. Requests fell 2.6%. The increase in errors deserves investigation even though the service handled less traffic.

This is the decision the first screen should support. Keep this plan as a working document. The public repository needs a short README explaining what actually shipped. Section 11 includes a draft.

## 01 / What the company is asking for

An operations lead has ten minutes each morning and thirty days of usage data for eight services. They need to direct their attention, check the evidence and decide what to investigate. The dataset ends on October 30, 2026. Treat that as the latest available day and make the date visible.

| Brief | What to build | How the reviewer can check it |
| --- | --- | --- |
| Small API and a page | A read-only endpoint serves validated daily records. The page fetches them. | Open the endpoint, then open the page and compare one service-day. |
| Two or three useful numbers | Error rate, recorded errors and requests for the selected period. | Filter to Search on October 30 and check all three values. |
| Filter by service | A labelled native select with All services and eight canonical names. | Pick one service, then reset. Every analysis element changes together. |
| Handle rough edges | Keep the input unchanged. Explain exclusions, missing values and uncertainty. | Open Data quality and compare its counts against the file. |
| One command | Provide a tested start command from a fresh clone, including dependency installation. | Run it in a clean directory with no existing dependencies. |
| Use Codex | Work in small tasks, review changes and verify results independently. | Explain one recommendation you changed and why, if applicable. |
| Public Git repository | Publish only project files safe for public sharing. | Open the link while signed out and follow the README. |
| Optional extras | Data tests first, then a deterioration signal, date range, search and one trend chart. | Each feature earns its place by helping answer the morning question. |

**Success targets to test.** In five seconds, can someone name the first service to inspect? In thirty seconds, can they explain the change using traffic and errors? In one minute, can they isolate a day and find the source of an incomplete total? These are design targets. Record observed results only if you run the exercise.

**Scope boundary.** One page, one endpoint, one dataset. Skip authentication, real-time polling, notifications, a chatbot, a database, cloud deployment and a settings area. There is no owner, incident history, release log or agreed service-level target in the file. Never invent those details.

## 02 / Establish the facts before building

The source contains **241 rows** spanning October 1–30. The brief implies 8 × 30 = 240 service-days if each service reports once daily. This is a reasonable working assumption for this particular file. Confirm it against the repeated pattern and document it.

| Field | Meaning | Handling |
| --- | --- | --- |
| date | Reporting day | Validate a real YYYY-MM-DD calendar date. Keep the day stable across time zones. |
| service | Service identifier | Preserve the original spelling for audit. Use a canonical name for filtering. |
| region | Deployment region | Display as context. Do not infer a service from its region. |
| requests | Traffic volume | Require a non-negative safe integer. |
| errors | Recorded errors | Require a non-negative safe integer no larger than requests for this dataset. |
| p95_ms | Daily response-time percentile | A value of 1,389 means about 95% of requests finished in 1,389 ms or less. Missing means unknown. |
| cost_usd | Reported daily cost | Work in integer cents. Keep the raw sign and flag unexplained negative amounts. |

### Data decisions and their consequences

| Observation | Implementation decision | Effect |
| --- | --- | --- |
| October 12, payments-api appears twice with all seven fields identical | Keep one copy. Match the complete tuple before any case conversion. | Avoid adding 92,895 requests and 280 errors twice. |
| October 19, both payments-api and Payments-API exist | Keep the consistent exact name. Set aside the conflicting variant with 588,035 requests and 737 errors. | Preserve the source record for review and exclude its numbers from calculations. |
| October 19, web-gateway has no confirmed row | Show a gap. The conflicting record resembles gateway traffic, but the file cannot establish that identity. | Mark web-gateway as 29/30 days. Do not claim zero traffic or a service outage. |
| October 5, media-resize and October 15, auth-api lack p95_ms | Keep each row. Display “Unavailable” for latency and omit only that value from latency summaries. | Requests and errors are still counted. |
| October 9, Search has −$130.28 | Preserve it as an unresolved cost adjustment. Exclude it from a clearly labelled positive-spend subtotal if shown. | Keep that day's traffic and errors. Ask whether the amount is a credit before reporting net spend. |

**Reconciliation.** 241 input rows − 1 exact duplicate − 1 unresolved row = **239 usable service-days out of 240**. Of those, 237 have latency and 238 have a non-negative cost. The missing gateway day is a consequence of incomplete coverage, not another row to subtract.

**Why this matters.** Simply lowercasing every name would make the filter look correct while merging two different sets of October 19 numbers. A reviewer should be able to see what is uncertain and how the decision affected totals.

### Implementation order for the cleaner

1. Load the fixed local file once at startup. Expect an array. Give each original row a source index for diagnostics. Never edit the input file in place.
2. Parse the fields explicitly. Avoid coercions such as converting null to zero. If the date, service, region or traffic counts are unusable, set the row aside with a reason. Treat latency and cost issues separately.
3. Remove exact duplicates by comparing a fixed-order array of the seven original values. Keep the first occurrence and record the extra index.
4. Use the eight observed canonical names in a small configuration list. Group candidates by date and trimmed, lowercased service name. Preserve spelling until conflicts are resolved.
5. For a lone recognised variant, normalise and record the change. For a conflict, accept a single exact canonical match and flag the others. If several different canonical records compete, set that group aside for review. Revisit the grouping key if multiple regions per service-day become valid.
6. Compare the accepted keys against the expected calendar. Produce missing-day diagnostics without inserting fake zero rows. Sort accepted records by date, then service.
7. Return accepted records, reporting boundaries, service names and issue details separately. Make the result independent of input order apart from source indices. Test this with reversed data.

## 03 / Decide what earns space on the first screen

The three primary numbers answer different questions. Use the same filtered rows for all of them. Display the period beside them.

| Primary metric | Calculation | Decision |
| --- | --- | --- |
| Error rate | 100 × total errors / total requests | Has reliability deteriorated after accounting for traffic? |
| Recorded errors | Sum errors | How many failures are involved? |
| Requests | Sum requests | Did demand change enough to explain the raw count? |

Use full precision for comparisons and round only for display. Show thousands separators and two decimal places for percentages. If requests total zero, the rate is unavailable. If there are no rows, show an empty state. Neither case should display a reassuring 0% rate.

**Why spend is secondary.** The most urgent finding is a reliability issue. Traffic helps explain it. Cost can stay in the detail view with coverage and the disputed amount visible. For the full range the non-negative subtotal is **$16,713.25** across 238 values. This figure is incomplete and should never be presented as a bill.

**Why daily P95 needs care.** Daily percentiles cannot be combined into a true weekly P95 from these summaries. Use the latest day's value in the table. For a weekly comparison, explicitly label the arithmetic mean “Average of daily P95 values” and show the number of valid days. Omit that comparison if coverage differs. A real weekly percentile would require request-level measurements or compatible histograms.

### Independent reference values

Use these as expected results for the supplied file under the policy above. All numbers displayed by the app must come from its calculations.

| Selection | Rows | Requests | Errors | Error rate |
| --- | ---: | ---: | ---: | ---: |
| All services, October 1–30 | 239 | 44,229,319 | 167,518 | 0.38% |
| All services, October 24–30 | 56 | 10,454,127 | 62,655 | 0.60% |
| Search, October 1–30 | 30 | 6,930,654 | 79,002 | 1.14% |
| Search, October 17–23 | 7 | 1,605,568 | 13,495 | 0.84% |
| Search, October 24–30 | 7 | 1,564,182 | 42,156 | 2.70% |
| Search, October 30 | 1 | 276,439 | 9,911 | 3.59% |

**Two numbers worth explaining in the interview.** Search accounts for 42,156 / 62,655 = **67.3%** of recorded errors in the final week. The share is calculated against all services for that week. Its error rate rose by **1.85 percentage points** using unrounded rates. Subtracting the displayed rounded percentages produces 1.86, which is why calculations must precede formatting.

## 04 / Make the deterioration signal explainable

Use a deterministic comparison. An operations lead should be able to reproduce the recommendation with a calculator.

1. Default to October 24–30, the latest seven days in the file. Compare October 17–23. Derive these dates from the latest day. Equal seven-day periods contain the same weekdays.
2. For a custom selection of N calendar days, use the immediately preceding N days. Apply service filters to both periods. Read the comparison from the entire cleaned dataset before restricting rows to the active dates.
3. For each service require complete coverage in both periods and positive request totals. A missing latency or cost alone does not invalidate a traffic comparison. Show “Insufficient history” or “Incomplete comparison” when appropriate.
4. Calculate the difference in percentage points between the two weighted error rates. For this demo, flag increases of at least **0.50 percentage points** with at least **100 current errors**. Keep both constants together. The first screens out small changes and the second limits tiny-volume alerts. These are provisional product choices, not company SLAs.
5. Rank qualifying services by current errors, then by rate increase, then by name. Lead with the first one. If none qualify, say “No comparable service crossed the alert threshold.” If none are comparable, explain the missing evidence instead.
6. For the default window, seven services are comparable. The gateway lacks one baseline day. Avoid a portfolio-wide change badge when any service is incomplete. The current totals for all eight services remain valid.

**Default callout**

> **Investigate Search first**  
> Error rate rose from 0.84% to 2.70%. Search recorded 42,156 errors while traffic fell 2.6%.  
> October 24–30 compared with October 17–23 · **View Search**

The action selects Search and reveals daily evidence. Its average daily P95 rose from 331 ms to 1,059 ms across two complete weeks. On October 30 alone, the service recorded 9,911 errors and a daily P95 of 1,389 ms. Suggest checking Search logs and recent deployments around the rise. The dataset does not identify the cause.

**Guard against a demo-only rule.** Change a test fixture so a different service deteriorates. The recommendation must follow the data. Test a stable fixture too. Never write a special condition for Search or October 30.

## 05 / Design the page around a ten-minute morning

### Reading order

| Position | What the lead sees | What they can do |
| --- | --- | --- |
| Header | Service operations · Data through 30 Oct 2026 · Daily snapshot | Confirm the reporting date. Never label the snapshot “Live”. |
| Filter row | All services, date presets, optional custom dates, Reset | Switch scope and always see the selected period. |
| Priority callout | Service name, measured change, traffic context, View service | Isolate the likely problem in one click. |
| Summary row | Error rate, recorded errors, requests | Judge scale and demand without scrolling on a laptop. |
| Service table | Service and region, errors, rate, rate change in percentage points, latest daily P95, coverage | Compare all eight, with flagged services first. Select a service for details. |
| Detail area | Daily error-rate trend and daily values for the selection | Locate the days worth checking. Read precise figures without relying on hover. |
| Data quality | A visible coverage summary and expandable issue list | See which values are missing, excluded or disputed. |

**A useful interface detail.** Put “56/56 service-days reported · 7/8 services comparable” near the default period. Inside Data quality, label the separate file-wide count “239/240 confirmed service-days across October 1–30”. This prevents a user from mistaking an older gap for missing data this week.

### Interaction rules

- Maintain a single applied filter state. The callout, totals, table, chart, comparison and selected-period coverage use that state. Derive values from the response. Avoid keeping separate copies of calculated totals in React state.
- Offer Last 7 days, All 30 days and a custom inclusive range. Constrain dates to the file. Keep the previous valid view while an invalid draft shows “Start date must be on or before end date.”
- Add case-insensitive search inside the service picker if time permits. Search narrows the options. Choosing an option applies it. Clear the query on Reset or when following the callout. Distinguish “No matching services” from “No records for this period.”
- Selecting a service keeps the current dates. Replace the callout button with “All services” in the focused view. Reset restores all services and the latest seven days.
- In the table, label the P95 column with the selected end date. If that day is missing, display a dash with an accessible explanation. Never silently substitute an older measurement.
- For the chart, use one line with dates on the horizontal axis and error rate (%) on the vertical axis. Plot the weighted daily rate for the active selection. Build the calendar first, leave gaps for missing data and label partial portfolio days. A single day gets a value and detail row instead of a line.
- If time is tight, use the daily table alone. It supports exact lookup and keyboard access. A chart adds value once it shows the same results as the table.

### Visual specification

Use a light, compact operations console. Give the table most of the width. A large promotional heading, side navigation and decorative graphics would push the evidence down the page.

| Element | Starting specification |
| --- | --- |
| Layout | Centred container up to 1,200 px. Use 24 px desktop gutters and 16 px mobile gutters. Align section edges. |
| Type | System sans-serif. Page title 26–28 px, key figures 28–32 px, body 15–16 px, table 14 px. Use tabular numerals and right-align numeric columns. |
| Palette | Background #F6F8FB, surface #FFFFFF, primary text #17243A, secondary #475569, action #1751B0. Pair dark amber #854D0E with a pale amber callout. |
| Emphasis | One prominent action. Use a short text label alongside warning colour. Reserve red for errors and avoid green “healthy” labels without service targets. |
| Spacing | Use 4, 8, 12, 16, 24 and 32 px spacing. Use thin borders, restrained radius and visible keyboard focus. |
| Responsive layout | At narrow widths, stack filters and totals. Keep service, error rate and errors visible. Move secondary data into row details or a labelled scrollable table. |

Use real labels, buttons, table captions and scoped headers. Provide a keyboard path to drill down and return. Announce result changes politely. Check focus visibility, contrast, 200% zoom, a 390 px width and a 1,366 px laptop layout. Keep the chart optional for understanding the page.

### Failure and recovery states

| Situation | Expected experience |
| --- | --- |
| First request pending | Show “Loading service usage…” with a stable layout. Avoid flashing zero metrics. |
| API unavailable | Show “Couldn’t load service usage” and a Retry button. Keep technical errors in the server console. |
| No confirmed data for the selected day | Explain the gap and offer “Show all services” or “Reset dates”. |
| One missing metric | Show the available values with a local explanation beside the gap. |
| No previous period | Keep current totals visible. State that comparison data is unavailable. |
| Empty or invalid source file | Return a controlled API error and a clear local diagnostic. Do not serve a blank success page. |

## 06 / Choose a stack that fits the assignment

| Choice | Why it fits | Cost or fallback |
| --- | --- | --- |
| React + TypeScript | A filter change affects several parts of the same screen. Typed records and explicit nulls make those relationships easier to check. | Types disappear at runtime. Validate the JSON separately. |
| Vite | Scaffolds the client quickly and can proxy local API requests. | Document the two development ports. Use a single server for the reviewer. |
| Node.js + Express | One language across browser and server. One route can read a fixed file and serve compiled assets. | A plain Node server is viable. Express keeps route and static-file handling short. |
| TypeScript server via tsx | Run a small typed server without a separate server compilation pipeline. | Keep tsx installed by the documented setup and type-check server code explicitly. |
| Plain CSS with custom properties | A single page needs a small set of reusable colours, spacing and responsive rules. | If a starter already has Tailwind, use it. Avoid spending the hour configuring styling tools. |
| Vitest | Fast checks for pure cleaning and comparison functions in the same TypeScript project. | Run once in the submission script. Avoid watch mode for reviewers. |
| Recharts, optional | A responsive line chart can reveal a sustained change. | Add only after the table, API and tests work. Skip the dependency if the table is sufficient. |

**Where the work happens.** Express owns file reading, validation, deduplication and diagnostics. The browser receives 239 confirmed records once. Pure TypeScript functions apply the filters, compute the metrics and rank services. At this size, this keeps every interaction instant and avoids a request for each filter. If the source grows substantially, move the same aggregation functions behind a paginated or filtered endpoint.

**Why keep inference out of the app?** The answer comes from exact counts and two date windows. A small rule is reproducible, works offline after installation and can explain every figure. Codex helps build and review the software. The running dashboard needs no model, account or API key.

### Suggested repository

| Path | Responsibility |
| --- | --- |
| data/service-usage.json | Original authorised sample, unchanged and outside the public assets folder |
| server/index.ts | Start Express, register the API before static middleware and serve the compiled client |
| server/clean.ts | Parse, validate, resolve conflicts, reconcile coverage and collect issues |
| shared/types.ts | Record, issue, coverage and response types |
| src/metrics.ts | Pure date selection, totals, daily series, baseline comparison and ranking |
| src/App.tsx | Fetch once, handle load states, own filters and coordinate the page |
| src/ServiceTable.tsx | Accessible service rows and selection action |
| src/styles.css | Layout, tokens, focus states and responsive rules |
| tests/clean.test.ts, tests/metrics.test.ts | Small synthetic cases plus reference checks for the supplied sample |
| package.json, package-lock.json, tsconfig files, vite.config.ts | Scripts, locked dependencies, type checking and development proxy |
| README.md, .gitignore | Run instructions, decisions, checks and exclusions |

Start with a few files. Extract the table or chart when it becomes useful. Keep calculations outside JSX so tests can call them without a browser.

## 07 / API contract and startup

**GET /api/usage** needs no parameters. Return JSON with the complete accepted dataset and safe diagnostics. A compact example of the fields follows. The arrays are abbreviated here.

```json
{
  "from": "2026-10-01",
  "to": "2026-10-30",
  "services": ["search", "web-gateway"],
  "coverage": { "input": 241, "expected": 240, "accepted": 239 },
  "rows": [
    { "date": "2026-10-30", "service": "search", "region": "ap-southeast-1",
      "requests": 276439, "errors": 9911, "p95_ms": 1389, "costCents": 13204 }
  ],
  "issues": [
    { "code": "missing_day", "service": "web-gateway", "date": "2026-10-19" }
  ]
}
```

- The real response contains all eight canonical names and all issue entries. Use nullable p95_ms and costCents. Keep disputed cost details in the issue entry. An issue records code, date, service where known, and a short explanation of the action taken.
- Return 200 when there is usable data, including partial coverage. For an unreadable or malformed source, return 500 with a stable message such as `{"error":"Usage data unavailable"}`. Unknown API routes return 404. Do not return the HTML app for API errors.
- Resolve one fixed file path relative to the server module. Never accept a path from the browser. Expose only the compiled client directory. Render imported names as text and avoid raw HTML. Bind locally for the demo.
- Use Vite's development proxy for /api to the Express port. For review, Express serves the built page and API together at **http://127.0.0.1:3000**. Print the URL after the server starts.

### One command from a clean clone

Pick a Node release compatible with the installed dependencies. Record the actual Node and npm versions you tested. Commit the lockfile. Use npm scripts so the reviewer needs no global TypeScript tools or separate terminals.

```json
{
  "scripts": {
    "demo": "npm ci && npm run build && npm start",
    "build": "tsc -b && vite build",
    "start": "tsx server/index.ts",
    "test": "vitest run",
    "dev": "vite",
    "dev:api": "tsx watch server/index.ts"
  }
}
```

Ensure the TypeScript project references include the browser, server, shared modules and tests. Set Vite's output to dist and let Express serve that directory. The reviewer runs **npm run demo** from the repository root. This installs locked dependencies, checks types, builds the UI and starts the server. It requires network access for the first install. After setup, **npm start** reuses the build. During development use **npm run dev:api** and **npm run dev** in separate terminals.

**Check the promise.** A successful development preview is insufficient proof. Clone the committed project into a fresh directory and run the exact reviewer command. Test the page and endpoint there, then stop the server. Avoid relying on an untracked local dataset or a pre-existing dist folder.

## 08 / Build in about sixty minutes

This is a time budget, not a claim about completion. Protect the last ten minutes for verification and handoff. If setup runs long, cut presentation extras first.

| Minutes | Work in order | Exit check |
| --- | --- | --- |
| 00–05 | Read the brief. Inspect repository instructions, existing files and Git status. Verify Node and npm. Review the source fields, dates, duplicates and suspicious values. Decide what can be public. | State the morning decision and write down the key expected numbers. |
| 05–12 | Scaffold React and TypeScript in an empty project or adapt the starter. Install dependencies, add scripts, set the proxy and create the endpoint. Render one fetched row. | Browser shows a real record. API returns JSON. Run an early build. |
| 12–23 | Extract the cleaner. Handle duplicates, service collisions, missing values and the negative cost. Write a fixture test for the collision and verify the file counts. | Endpoint reports 239 accepted rows and eight services. Original file is unchanged. |
| 23–34 | Implement the weighted rate and counts. Build the service select, three figures and table. Start with all available days if date controls are unfinished. | All-data and Search totals match section 03. Reset works. Core is usable. |
| 34–41 | Add the seven-day preset and comparison rule. Show the highest-priority service, its evidence and a working drill-down. Add a weighted-rate test. | Search leads. Gateway has an incomplete comparison. Changing service removes unrelated warnings. |
| 41–48 | Apply typography and responsive layout. Add the data-quality disclosure, retry and empty states. Add custom dates and picker search if time remains. | Keyboard navigation and narrow screen work. No placeholder controls. |
| 48–50 | Decide whether the optional chart fits. If unfinished, keep the daily table. Freeze features and remove unused imports and scaffolding. | Every visible action works. |
| 50–56 | Run tests and build. Check the browser, endpoint and console. Commit the working version and run the clean-clone command in a second directory. | Record actual results and address the first blocking failure. |
| 56–60 | Finalise the README. Review tracked files, diff and history for unsafe material. Publish the authorised repository and verify its public link. | Reviewer can run the project, understand limitations and see what you would change. |

**If time runs out.** Keep the reliable endpoint, service filter, three metrics, basic table, one or two tests, run instructions and honest limitations. Drop the chart, custom dates and search in that order. If the comparison is unfinished, remove the callout and describe it as future work. Submit what works and say where you stopped.

### Practical setup for a new empty folder

Run the scaffold only in an empty project directory. Preserve an existing starter and its package manager if one is provided.

```sh
npm create vite@latest . -- --template react-ts
npm install
npm install express
npm install -D @types/express @types/node tsx vitest
```

Check the scaffold's TypeScript settings and the installed versions before applying the example scripts. Add the data directory, code and tests. Install Recharts only if using it. Keep the lockfile in sync. Suggested commit boundaries are data handling and API, then dashboard and filters, then tests and documentation. Commit only real changes.

## 09 / Use Codex with clear checkpoints

Give Codex the assignment, the dataset and this plan in the project context. Use the following prompts one at a time. Read the resulting diff and verify each checkpoint before expanding scope.

### A. Inspect before editing

> Read the assignment, repository instructions and service-usage.json. Make no edits yet. Tell me the operations lead’s first decision, the smallest working feature set and the uncertain data cases. Count raw rows, distinct service-days and missing days. Explain what would go wrong if you lowercased service names immediately. Propose a short implementation sequence and one feature to cut.

**Review checkpoint.** Require a reason for every exclusion. Check the two October 19 records directly. Challenge any proposal that silently assigns one to another service.

### B. Build the smallest working path

> Implement the fixed-file API, cleaning function and a page with service filtering, weighted error rate, recorded errors, requests and a service table. Preserve the raw file. Keep the data rules testable outside React. Add a collision test and a weighted-rate test. Configure the one-command demo. Run tests and a type-checked build. Report changed files, actual results and remaining issues. Stop before adding optional features.

**Review checkpoint.** Trace one row through the API and UI. Look for totals calculated twice, silent conversion of null to zero, general-purpose abstractions and numbers copied directly into components.

### C. Add the morning decision

> Use complete adjacent windows and the rule in section 04. Implement the latest-week default, comparison coverage, a ranked callout and service drill-down. Make every view respond to the same filters. Include a test where another service wins and one where no service qualifies. Add custom dates, picker search and a daily trend only within the remaining budget. Keep the daily figures accessible without the chart.

**Review checkpoint.** Select a different service and a period without history. Confirm that stale Search copy disappears. Check that All 30 days still displays useful totals.

### D. Review like a hiring engineer

> Review this repository against the original brief. Identify the highest-impact discrepancy first. Try a fresh clone, the exact README command, the API, missing data, keyboard navigation and narrow layout. Show actual pass or fail evidence. Separate checks you ran from checks you could not run. Fix failures within scope, rerun affected checks and summarise remaining trade-offs. Do not publish or send anything.

**Ownership.** Keep a short note of one decision you made after reviewing the generated work. Be prepared to explain the formula, the excluded row, one failing test you addressed if there was one, and why the current scope fits the brief.

## 10 / Verify the calculations and the user experience

### Automated checks

Start with the first two tests. Add the others in risk order. Use small synthetic fixtures so a reviewer can see the bug each test catches.

| Test | Input or action | Expected result |
| --- | --- | --- |
| 1. Duplicate and conflict | Two identical canonical rows and one differently cased row with other counts on the same day | One accepted row, one duplicate, one conflict. Reverse the input and check the same totals. |
| 2. Weighted rate | 10 errors in 100 requests and 0 in 900 | 10 / 1,000 = 1%. A result of 5% reveals an average-of-rates bug. |
| 3. Missing metrics | A row with null P95 and a row with negative cost | Keep both rows' traffic. Exclude only affected metric values and create two issues. |
| 4. Denominators | Zero requests, then no rows | No NaN or Infinity. Show an unavailable rate for zero requests and an empty view for no rows. |
| 5. Date boundaries | October 24–30, including both endpoints | Seven days. Prior window October 17–23. No day counted twice. |
| 6. Missing day | Remove one baseline row from a service | Keep current figures and skip the comparison for that service. |
| 7. Threshold boundary | Same 20,000 requests per period, errors rising from 0 to 100 | Exactly +0.50 percentage points and 100 errors qualifies. A 99-error case fails. Use stable arithmetic at boundaries. |
| 8. Ranking | Two qualifying services with different error counts, then a stable dataset | Higher error count leads. Stable sample produces no warning. |
| 9. End-to-end data check | Run cleaner and metrics against the supplied file | Reconcile to section 03. Match the final-week Search figures and seven comparable services. |
| 10. API failure | Simulate a missing or malformed input using a temporary test fixture | Controlled error response. No stack trace or local path in the browser. |

### Manual acceptance run

- [ ] Start from a fresh clone with the documented command. Open the printed URL. Check for console errors, failed requests and missing static assets.
- [ ] Open /api/usage. Confirm the JSON includes eight services, 239 accepted rows and a missing-day diagnostic.
- [ ] Confirm the latest-week totals show **0.60%**, **62,655** and **10,454,127**. Confirm the callout identifies Search.
- [ ] Choose View Search. Look for **2.70%**, **42,156** and **1,564,182**. Inspect the last day and verify its 1,389 ms daily P95.
- [ ] Choose web-gateway for October 19 alone. Verify the missing-day message and a working way back. If custom dates were cut, exercise this through a unit test.
- [ ] Select all thirty days. Verify the total of 167,518 errors and that no unsupported comparison appears.
- [ ] Try an invalid range, a search with no matches and a reset. Mark omitted optional features as omitted.
- [ ] Check keyboard focus, small screen, zoom and loading failure. Retry after restoring the API. Confirm the table remains understandable without colour.
- [ ] Ask a fresh reader which service they would investigate first and why. Record the answer if possible. Never present an unrun usability exercise as evidence.

## 11 / README draft for the public repository

Adapt the following copy after implementation. Remove unshipped features, replace bracketed items and include only verified results. Keep the long build plan separate.

---

# Service operations dashboard

An operations lead has ten minutes to decide where to look first. This page summarises thirty days of service usage and lets the lead narrow the view to a single service.

**First finding.** Search recorded 42,156 errors during October 24–30, 2026, compared with 13,495 the week before. Traffic fell 2.6% while the error rate rose from 0.84% to 2.70%. I would check Search logs and recent changes first. The data cannot establish the root cause.

### Run locally

Requires Node [tested version] and npm [tested version]. From the cloned repository root, run the following command.

```sh
npm run demo
```

Open [the local dashboard](http://127.0.0.1:3000). The command installs locked dependencies, builds the client and starts the API. The first install needs network access. Use Ctrl+C to stop it. Run `npm test` for the automated checks and `npm run build` for type checking and the client build.

### Try it

1. Compare the latest seven days with the preceding week.
2. Choose View Search to inspect the service driving most errors.
3. Select All 30 days and open Data quality to see where coverage is incomplete.

### How it works

Express reads and validates the local sample once. React filters the accepted records and calculates rates as total errors divided by total requests. The dataset is small enough to send in one response. Shared TypeScript types keep the API and UI aligned.

The comparison flags services with a rise of at least 0.50 percentage points and at least 100 current errors across complete periods. These are adjustable demo thresholds. The table shows the latest daily P95 in milliseconds.

### Data decisions

I retained 239 of 241 rows. I removed an exact October 12 duplicate and set aside a conflicting October 19 service label. Web Gateway has no confirmed record for that day. Two missing latency values and one unexplained negative cost remain visible as data-quality issues. Their valid traffic counts are included.

### Verification and limitations

- Automated checks — [actual test count, results and scenarios].
- Manual checks — [actual clean-clone, browser and filter checks].
- Codex contribution — [specific task it helped with and a decision I reviewed].
- Remaining work — [what was skipped or could not be verified].

**One thing I would change.** I would ask the data producer for a stable service ID and a unique daily record key. That would let the importer resolve naming conflicts reliably and make the October 19 totals easier to verify.

---

## 12 / Submission and interview handoff

### Final repository review

1. Confirm the sample may be included in a public submission. The brief requests a public repository and excludes secrets and employer code. Review the actual file and any accompanying restrictions. If sharing the source data is restricted, package a clearly identified synthetic fixture and update the demo findings and tests accordingly.
2. Ignore node_modules, dist, local environment files, logs and editor state. Keep the lockfile. Inspect `git status --short`, `git diff --cached`, `git ls-files` and the commit history. Check for accidentally tracked credentials, personal paths, unrelated files and unused boilerplate.
3. Run `npm test` and `npm run build`. Verify the committed revision in a separate clean clone. A locally working file that Git never tracked will be missing there.
4. Add a screenshot of the actual working default view if time allows. Remove unfinished badges and placeholders. Include the tested versions, exact startup command, data decisions, checks, skipped items and one improvement.
5. Publish the reviewed repository, open the public URL while signed out and check that the default branch contains the final commit. Submit the repository link through the company’s requested channel. Preserve the submitted commit identifier.

### A 60-second walkthrough

| Time | What to show | What to say |
| --- | --- | --- |
| 0–10 seconds | Default screen | “The first question is which service deserves attention this morning.” |
| 10–25 seconds | Search callout | “Search accounted for 67.3% of the week’s errors. Its traffic fell slightly, so higher demand does not explain the increase.” |
| 25–40 seconds | Filter and daily detail | “I can isolate Search and see that October 30 had 9,911 errors. I would check logs around the rise.” |
| 40–50 seconds | Data quality | “I kept the uncertain October 19 row out of the totals. Assigning it to Web Gateway would have been a guess.” |
| 50–60 seconds | Tests and README | “Here is how I checked the calculation. A stable service ID would remove the most important ambiguity.” |

### Questions to be ready for

**Why can’t you average daily error rates?** A quiet day would have the same influence as a busy one. Summing errors and requests first weights each request equally.

**Why didn’t you automatically fix the gateway row?** Its values resemble gateway activity, but the record names a different service. Guessing could change two services’ numbers and hide the upstream problem.

**What would make you change the alert rule?** Actual service targets, historical variability and feedback on which warnings led to useful action. A low-volume critical service might deserve a different threshold.

**What would you cut if the deadline moved forward?** The chart and custom controls. The service table, dependable numbers, filter, startup command and evidence of testing are more important.

**What counts as finished?** A reviewer can start the committed project with one command, identify the priority service, reproduce the numbers, understand what is missing and see the limits of the implementation.
