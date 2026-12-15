# Business Empire

A business tycoon game in a single `index.html`. You found a company and grow it month by month. Rival companies with their own personalities compete with you. Built from the *Business Empire: Claude Code build prompt*.

**To play:** double-click `index.html` and it opens in Chrome. There's no server, no build step and nothing to install.

## Controls
- **Space / Enter**: end the month
- **1–9**: switch screens (HQ, Operations, Locations, Marketing, People, Finance, Competition, R&D, News)
- **Sim 3 months**: repeats your current settings. It stops early for a decision, a milestone or a cash warning.
- Add `?debug=1` to the URL to open the debug panel. It shows the balance-sheet and cash checks and the time each month took to simulate. It can also run the headless balance test.

## Build status
| Stage | Status |
|---|---|
| 1. Core loop | ✅ Done |
| 2. Finance and people | ✅ Done |
| 3. Expansion | ✅ Done |
| 4. All six industries | ✅ Done |
| 5. Rivals for real | next |
| 6–9 | planned |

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

### Stage 2 contents
- **Full books:** inventory and supplier payables (working capital), loans, a line of credit, paid-in capital and retained earnings. The cash-flow statement shows the change in inventory, the change in payables, borrowing, repayments and investor equity. Assets always equal liabilities plus equity.
- **Credit rating** from AAA to D, built from a visible score: track record, profitability, debt vs. equity, interest coverage, cash cushion, missed payments, and whether you have a CFO. The rating sets the loan spread, how much you can borrow and the size of the credit line.
- **Loans:** 24, 36 or 60-month annuity loans with prepay and payoff. The line of credit can draw automatically to cover a negative month.
- **Cash crisis:** close a month below $0 and you get three months to recover. The options modal offers a credit-line draw, a bank loan, an expensive emergency loan, or a rescue investor who buys a big stake in a down round.
- **Ownership:** a cap table (you, employee options, investors) and your net worth, which is your stake × valuation.
- **People screen:**
  - Culture is built from pay, benefits, training, leadership and HR. You set benefits (four levels) and a training budget.
  - Named location managers rated on Operations, People, Sales and Cost Control. Each has a trait (Penny Pincher, Hype Machine, Mentor, Hothead, Loyal, Perfectionist, Climber, Steady), plus ambition, salary vs. market and morale.
  - Five executive roles: COO, CFO, CMO, CTO and Head of HR. Executives get stock options from your stake that vest over 4 years.
- **Hiring pool:** candidates show rating ranges until you pay to interview them. A recruiting firm or executive search brings strong candidates with known ratings. Well-trained baristas get promoted from within.
- **Without a manager** you run your first café yourself (a 45 rating). Raises, firing (with severance), managers who quit or get poached, walkouts, union drives and star-employee raise demands are all in.
- **Frontline staff:** skill grows with tenure and training. Layoffs pay severance and hit morale. Turnover depends on morale, culture, HR and unions.
- Rivals hire managers too, get bulk-buying discounts as chains, and raise prices when they lose money.
- 23 events. Old v1 saves migrate automatically.

### Stage 3 contents
- **Locations screen:** an SVG map of the US showing your cafés, franchises and rival chains in all 25 cities. Click a city to see its economics and open a café there. Below the map is a sortable table of every location; click a row for its detail view (staffing, last month's P&L, condition, actions).
- **Seven site types:** Main Street, downtown, suburb, mall, campus, airport and drive-thru. Each has its own build-out cost, rent, foot traffic and build time (1–3 months, paid up front). Each city has a cap on how many locations you can run.
- **New cities** start with low awareness: part of your national brand, more if you're already in that region. An optional grand-opening campaign buys a head start.
- **Location actions:** renovate (restores condition), expand (+15% capacity), relocate (lease penalty, 30% salvage, rebuild) and close (lease penalty, severance, write-off).
- **Product lines:** 10 products, each with its own price, cost, demand, menu draw and cannibalization of the others. Seven of them launch for a one-off fee, most after R&D. The Grocery Line sells nationally through stores.
- **R&D tree:** 12 projects in three tiers. Projects take money and months and can fail, and a retry after a failure is cheaper. A CTO adds a second team and better odds. Tech gives demand, productivity, cost and quality effects, and unlocks products and the drive-thru site.
- **Franchising** unlocks at 10 healthy company-owned cafés. You set the royalty, the fee and the vetting standard. Franchisees pay a fee plus royalties. Bad operators hurt your reputation everywhere; you can train them ($10K) or terminate them ($15K).
- **Acquisitions:** regional chains, distressed rivals and two suppliers (vertical integration). Sellers have a hidden walk-away price: they counter when you come close, and a lowball offer ends talks for two months. Deals carry due diligence and integration costs and lose some customers and staff. The premium over book value is booked as goodwill.
- Old v1 and v2 saves migrate to v3 automatically.

### Stage 4 contents
- **Six industries**, each with its own products, sites, R&D tree, suppliers, rivals, events, milestones and economics:
  - **Coffee:** one café.
  - **Food:** a food truck, $9–16 mains. Upgrade truck → fast-casual → sit-down (Locations → open a location → Upgrade), or open any format directly once researched.
  - **Gyms:** a boutique studio. Memberships with monthly signups and cancellations, a January surge and a summer slump. Watch the churn.
  - **Sneakers:** an online store with one shoe. Factory orders land 2 months later (auto-reorder or order by hand), inventory ties up cash, clearance sells off old stock. Limited drops sell on hype.
  - **Mobile apps:** a 3-person studio. Users are a stock: installs, invites and churn. Revenue from ads and subscriptions, server costs per user, and venture rounds (Seed → Series C) priced on users and growth.
  - **Sports drinks:** a regional brand with one flavor. A co-packer contract caps production (5 tiers). Pitch grocery, gas and big-box buyers city by city for shelf space; slow sellers get pulled from shelves.
- **New-game wizard:** mode → industry → hometown → founder background → name, color, logo, difficulty and seed. Challenge mode is shown but arrives in Stage 8.
- **Founder backgrounds:** Business School Grad (cheaper loans), Salesperson (marketing works harder, better known at home), Family Money (2× cash, investors value you lower), Self-Taught Hustler (lower costs, tiny bankroll), Industry Veteran (better early managers).
- **Industry screens:** the Operations screen opens with each industry's signature panel. The HQ shows the industry's key number (members, users, stockouts, stores carrying you). Every screen, event and headline uses the industry's own words.
- Old v1–v3 saves migrate to v4 automatically.

**Balance after 60 months** (balanced bot, median company valuation / first profitable month):

| Industry | Balanced bot | First profit | Do-nothing bot |
|---|---|---|---|
| Coffee | ~$7–8M | month 7–9 | survives at 5 years, sliding |
| Food | ~$3–4M | month 3–4 | mostly bankrupt |
| Gyms | ~$9–11M | month 9–10 | survives at 5 years, bankrupt by 10–14 |
| Sneakers | ~$15–30M, plateaus later | month 6–8 | bankrupt |
| Mobile apps | ~$15M (funded, still burning cash) | rarely within 5 years | bankrupt without funding |
| Sports drinks | $1–70M, hit-driven | month 5–6 | mostly bankrupt |

Known issue for Stage 9: store chains keep compounding. At 15 years the balanced bot is worth hundreds of millions in coffee, food and gyms, against the spec's $20–100M for a great run.

## Tests
```bash
node tests/engine.test.js 60 30   # determinism, reconciliation, perf, save round-trip, v1/v2 migration, finance/people and expansion actions, bot balance
```

```bash
node tests/industries.js          # all six industries × every bot: no NaN, no negative stock, price sanity, each signature mechanic, backgrounds, v3→v4 migration
```

```bash
node tests/cities.js              # all 25 hometowns: player and rival economics after 24 months
```

```bash
node tests/balance.js 180 20      # every bot strategy on the same seeds: bankruptcies, best of field, valuation at 5 and 15 years
```
The engine is the `<script id="engine">` block in `index.html`. It never touches the DOM, so the tests pull it out and run it in Node.
