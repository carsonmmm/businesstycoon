# Business Empire

A business tycoon game in a single `index.html`. You found a company and grow it month by month. Rival companies with their own personalities compete with you. Built from the *Business Empire: Claude Code build prompt*.

**To play:** double-click `index.html` and it opens in Chrome. There's no server, no build step and nothing to install.

## Controls
- **Space / Enter**: end the month
- **1–6**: switch screens
- **Sim 3 months**: repeats your current settings. It stops early for a decision, a milestone or a cash warning.
- Add `?debug=1` to the URL to open the debug panel. It shows the balance-sheet and cash checks and the time each month took to simulate. It can also run the headless balance test.

## Build status
| Stage | Status |
|---|---|
| 1. Core loop | ✅ Done |
| 2. Finance and people | next |
| 3–9 | planned |

### Stage 1 contents
- Coffee shops, one hometown chosen from 25 US metros, one café.
- Price for each product, quality tier, a marketing budget across 5 channels, and staff headcount and wage level.
- A live estimate of next month. It comes from the same engine function that runs the month.
- **End Month** runs these steps in the order the spec sets: rival moves, economy, demand and share, capacity, books, people, rival AI, events, valuation, news, milestones, crisis.
- The **Month in Review** modal shows a "what changed in profit" breakdown, the top headlines and any decisions waiting.
- Income statement by month, quarter and year. There is also a cash-flow summary and a balance sheet that reconciles.
- HQ screen: a strip of 7 KPIs with tooltips, revenue/profit/cash charts, a "where the money went" donut, a to-do list and milestones.
- Two rivals, a Discounter and a Premium Brand. They follow the same rules as you. They announce price moves a month before those moves take effect, and they can expand, close locations or go bankrupt.
- 18 events, including choice events with partly hidden outcomes and follow-ups that come back months later.
- Economy: a business cycle, inflation, and commodity prices for beans.
- Saves: an autosave (every month end, after each change, and when the page closes), 3 manual slots, and JSON export/import.
- A seeded RNG (mulberry32), so a game is deterministic.

## Tests
```bash
node tests/engine.test.js 60 30   # determinism, statement reconciliation, perf, save round-trip, bot balance report
```

```bash
node tests/cities.js              # all 25 hometowns: player and rival economics after 24 months
```
The engine is the `<script id="engine">` block in `index.html`. It never touches the DOM, so the tests pull it out and run it in Node.
