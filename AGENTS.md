# ID8NXT project rules

Help an operations lead decide which service to investigate first and explain why in plain English.
Read the assignment and `ID8NXT-Build-Plan.md` before editing. Preserve existing work.
Wait for Adit's explicit instruction to start implementation. Creating this file is a separate task.

## Work one step at a time

Once authorised, finish and check each step before starting the next. Fix failures and rerun the check.
Briefly report what changed, what passed or failed, and what comes next. Pause if Adit asks you to stop.

1. Inspect the project and source data. Confirm the eight services, dates and unusual records.
2. Connect a small read-only API to the page. Verify a real row in the browser.
3. Clean the data and test the rules. Reconcile the counts against the original file.
4. Build the service filter, totals and table. Verify that changing the service updates every figure.
5. Add optional features in order of value. Start with the comparison, then dates, search and a chart.
6. Check the page, run the tests and build, then verify the README command from a clean copy.

Aim for about one hour. Protect time for tests and handoff. Cut optional features first.

## Keep the code small

- If 50 clear lines solve the problem, use 50. Never compress readable code just to lower the count.
- Use React, TypeScript, Vite, Express, plain CSS and Vitest as planned. Justify new dependencies.
- Keep calculations out of the UI. Reuse one calculation per metric and one applied filter state.
- Avoid unused helpers, extra layers, unrelated refactors, placeholder buttons and speculative features.
- Use descriptive names. Comment only on decisions that need explanation. Avoid jargon and filler.
- Use ordinary arithmetic for insights. No model calls, database or external services are needed.

## Protect the numbers

- Keep the original JSON unchanged. Validate inputs and preserve missing values as unknown.
- Remove exact duplicates before normalising names. Set aside conflicting labels and explain exclusions.
- Never guess the missing gateway row. Keep valid traffic when latency or cost is questionable.
- Divide total errors by total requests. Handle zero requests and round only for display.
- Compare complete equal periods. Explain thresholds and missing history. Never hardcode a winning service.
- Keep expected totals in tests only. For the supplied file, expect 239 accepted rows from 241 inputs.

## Make the page useful

- Show the reporting dates, priority service, evidence and next action. Avoid unsupported claims about causes.
- Use clear labels, readable numbers, consistent spacing and visible keyboard focus. Never rely on colour alone.
- Check loading, empty, incomplete and error states. Test the filter and reset on desktop and mobile.

## Verify and hand off

- These commands are planned until setup. Keep them aligned with package.json and the README.
- Run `npm test` after logic changes, `npm run lint` when configured and `npm run build` before handoff.
- Verify `npm run demo` installs dependencies, builds and serves the page and API from a clean clone.
- Test duplicates, conflicting names, weighted rates and incomplete periods. Check one service-day by hand.
- Review the diff. Report actual commands, results and skipped checks. Never claim an unrun check passed.
- Keep secrets, local paths and employer code out of Git. Serve only the fixed dataset through the API.
- Document startup, data decisions, limitations and one improvement. Publish only when explicitly authorised.
