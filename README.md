# ClearMoney Calcs

Free educational personal-finance calculators and guides for loans, mortgages, credit cards, salary, savings and debt.

**Website:** https://clearmoneycalcs.com/

## Project purpose

ClearMoney Calcs helps people explore financial scenarios with interactive calculators, worked examples and explanations. It is for education and planning, not individualized financial or tax advice.

- Pure TypeScript calculation functions and Vitest tests.
- Interactive calculator interfaces and MDX educational guides.
- Next.js App Router, React, TypeScript and Tailwind CSS.
- Documented financial regression tests and privacy reviews.

Calculator inputs can be sensitive. Shared links may disclose values to recipients. Historical local privacy checks do not certify production hosting or tracking behavior.

## Getting started

Use a Node.js version compatible with Next.js 16 and npm.

```bash
git clone https://github.com/Sksourav06/MoneyCalcly.git
cd MoneyCalcly
npm ci
npm run dev
```

Visit http://localhost:3000. If needed, copy .env.example to .env.local and use test values; never commit credentials or real financial inputs.

## Quality checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run format:check
```

Financial changes should include independently verified expected values, rounding checks and edge cases such as zero interest.

## Repository structure

| Path                    | Purpose                                  |
| ----------------------- | ---------------------------------------- |
| app/                    | Pages, routing and metadata              |
| components/calculators/ | Interactive calculator interfaces        |
| lib/formulas/           | Calculation logic and tests              |
| lib/data/               | Financial source data                    |
| content/                | Educational guides                       |
| docs/                   | Historical audits and release checklists |
| .github/workflows/      | Repository automation                    |

See [CLAUDE.md](CLAUDE.md) for architecture conventions, checking current implementation where historical instructions differ.

## Contributing

Bug reports, accessibility improvements, tests and sourced financial data corrections are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## License

Project-owned software is available under the [MIT License](LICENSE). Third-party dependencies and materials retain their respective licenses; the license does not grant trademark rights.

## Project status

Historical local validation is documented in [docs/production-readiness-v4.md](docs/production-readiness-v4.md). Production readiness and adoption must be verified independently.

## IndexNow

After a production deployment, submit only new or changed URLs:

```bash
npm run indexnow -- /loans/new-tool-calculator /loans
npm run indexnow -- --dry-run
```

The script verifies the live key file first. Avoid repeated submissions of unchanged URLs. Google uses the sitemap rather than IndexNow.
