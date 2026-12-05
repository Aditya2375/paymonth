# paymonth

**Live: https://aditya2375.github.io/paymonth/**

Dividend cash by **payable** month for your holdings, next 12 months. Declared payments (announced by the company) and estimated payments (projected) are drawn differently and totalled separately.

Worked example, checked by `tests/test_calc.js`: Microsoft declared $0.91 on 10 Jun 2026, ex/record date 20 Aug, payable 10 Sep. 100 shares = $91, in September. Not June (declaration) and not August (ex-date).

## How estimates work
After the last announced payment, the page repeats the last regular amount at the typical spacing of recent payments (monthly, quarterly, semiannual or annual). Special dividends (an amount over 3x the recent median, such as Costco's $30) are shown but never repeated. Estimates are guesses; companies change or skip dividends.

## Data
`pipeline/fetch.py` pulls dividend history, including declared-but-unpaid rows, from Nasdaq's public quote API. That API returns history only for Nasdaq-listed names, so 12 are included: MSFT, AAPL, PEP, CSCO, COST, AMGN, TXN, QCOM, SBUX, HON, CMCSA, MDLZ. Gross amounts, before tax. Holdings stay in your browser (localStorage). Not investment advice.

Test: `node tests/test_calc.js`. Static site in `docs/`. MIT OR Apache-2.0.
