# Contributing to ClearMoney Calcs

Bug reports, financial accuracy improvements, tests, documentation and accessibility fixes are welcome.

By submitting code, you agree to license your contribution under the project's [MIT License](LICENSE). Submit only material you have the right to contribute. Check existing issues and discuss substantial changes first. Never include real financial inputs, credentials or private URLs.

## Setup

Run npm ci and npm run dev. Use synthetic data and never commit .env.local.

## Changes

Keep calculation logic in lib/formulas/ and separate from UI formatting. Add Vitest cases with independently calculated expected results, including zero rates, rounding and invalid inputs. Cite authoritative sources and effective dates for financial data. Check keyboard accessibility and mobile layouts. Review privacy and third-party requests when changing input handling.

## Validation

Run npm run lint, npm run typecheck, npm test, npm run build and npm run format:check. Report failures and checks not run honestly. Open a focused pull request with the problem, approach, evidence and privacy implications.

See [SECURITY.md](SECURITY.md) for private vulnerability reporting and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for community expectations.
