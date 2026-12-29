# Business Empire

A business tycoon game in a single `index.html`. You found a company and grow it month by month. Rival companies with their own personalities compete with you. Built from the *Business Empire: Claude Code build prompt*.

**To play:** double-click `index.html` and it opens in Chrome. There's no server, no build step and nothing to install.

## Controls
- **Space / Enter**: end the month
- **1–9, 0, -**: switch screens (1 HQ, 2 Operations, 3 Locations, 4 Marketing, 5 People, 6 Finance, 7 Competition, 8 R&D, 9 Markets, 0 News, - History)
- **Esc**: close a dialog
- **Help & tour** (sidebar, or the How to play card on the menu): a guided tour of every screen, a one-page guide to the rules, and a searchable glossary. New players are offered the tour when they start their first game.
- **Acronyms** such as CFO, EBITDA, IPO, P/E or AAA have a dotted underline on every screen. Hover over one (or tap it on a touch screen) to see what it means.
- **Sim 3 months**: repeats your current settings. It stops early for a decision, a milestone or a cash warning.
- Add `?debug=1` to the URL to open the debug panel. It shows the balance-sheet and cash checks and the time each month took to simulate. It can also run the headless balance test.

## Build status
| Stage | Status |
|---|---|
| 1. Core loop | ✅ Done |
| 2. Finance and people | ✅ Done |
| 3. Expansion | ✅ Done |
| 4. All six industries | ✅ Done |
| 5. Rivals for real | ✅ Done |
| 6. Events and news | ✅ Done |
| 7. Stock market and IPO | ✅ Done |
| 8. Challenge mode and progression | ✅ Done |
| 9. Balance and polish | ✅ Done |
| 10. Four new industries and bug fixes | ✅ Done |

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
- Saves: five save slots (see the save-slot update below) and JSON export/import.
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

### Stage 5 contents
- **Six rival personalities:** Discounter, Premium Brand, Copycat, Giant, Scrappy Startup and Shark. Each difficulty sets how many you face (3–5). Every game has a Discounter and a Premium Brand; the rest are drawn at random.
- **Full AI:** rivals price against you city by city, expand into cities they like, open and close locations, hire, and react to how they feel about you. Each personality has a signature move: the Copycat copies your launches, the Startup raises venture money, the Shark makes you buyout offers, and the Giant is already listed on the exchange.
- **Relationships:** a meter from bitter to friendly for each rival. Price wars, poaching and takeover talk sour it; a yearly gesture warms it. Bitter rivals refuse to sell to you.
- **Research firm:** pay for intel to see a rival's real margins, cash and plans.
- **Life cycle:** rivals go bankrupt (their stores are auctioned as cheap targets), merge, or get born as new startups.
- **Competition screen:** a city selector, relationship bars, an intel panel and "Reach out".

### Stage 6 contents
- **134 events** across Problems, People, Opportunities, Scandals and the Economy. 81 of them are choices, and some come back months later as follow-ups. Odds react to your state (a run-down location breaks down more, unhappy staff ask for raises).
- 2–4 events a month, always including one decision.
- **The Empire Street Journal:** a monthly newspaper with a front page, rival news, the market and an opinion column that praises or roasts you. The archive keeps six years.
- **Rankings and rich lists:** each December, the Top 25 companies in your industry (you, rivals and 24 other firms). Capital magazine publishes the Capital 400 richest people every September and your hometown's 50 richest every March (see Update 1.29).

### Stage 7 contents
- **The exchange:** 18 listed companies, an index, market mood, daily movers and a ticker tape. Rivals can list too.
- **Funding:** angel, seed and growth rounds priced on your numbers.
- **IPO:** reach $50M of yearly revenue with 4 profitable quarters (or 30% growth for apps) and a CFO. Pick a bank and a roadshow, set the price range and float, then ring the bell. Opening day can pop or flop.
- **Life as a public company:** quarterly earnings against analyst estimates, guidance, a board that can oust you, buybacks, dividends, stock splits, share issues, option grants and selling your own shares.
- **Takeovers:** buy public rivals with a tender offer, and defend against hostile bids (poison pill, buyback, white knight or accept).
- **Trading:** buy and sell stocks with company or personal money. Net worth tracks your stake plus your portfolio.
- **Markets screen:** exchange, stock detail with trading, Funding & IPO / Your stock, and Portfolio.

### Stage 8 contents
- **Challenge mode:** five-year scenarios scored out of 1,000. Bootstrapped, Recession Start, Turnaround, David vs. Goliath, Race to IPO, Lean and Mean, Ten Cities, plus a **Daily Challenge** that is the same for everyone on a given date.
- **Score:** company value, cumulative profit, market share, balance sheet and the scenario's own goal, graded S to D. High scores are kept per scenario.
- **47 achievements** stored across games, from "Zero to Hero" to "Ring the Bell" and "Hostile Takeover".
- **Retire or sell** at any time. Every finished career goes into the **Hall of Fame** with a founder legacy (1–5 stars and a title).
- **History screen:** valuation and net worth over the whole run, year-by-year records, key moments, achievements and the Hall of Fame.

### Stage 9: balance and polish
- **Fashion fatigue (sneakers):** a brand that launches nothing new, runs no drops and finishes no R&D for 15 months slowly loses buyers. Before this, a do-nothing sneaker brand kept growing for 15 years. Line freshness shows on the Operations screen.
- Six-industry browser playtest (30 months each, every screen): no script errors, no NaN or undefined, no coffee wording left in other industries.
- Map labels for crowded cities (New York, Philadelphia, Washington) no longer overlap. Tooltips and wording no longer assume coffee.
- Already in from earlier stages: count-up numbers in the Month in Review, confetti on milestones, a red tint during a cash crisis, and tooltips on every business number.

### Update: four new industries
Ten industries now. The four new ones:
- **Car dealerships:** start with a used-car lot. Each car is a big sale with a thin margin, and buyers compare prices, so a few percent too high empties the lot. Service, financing and parts pay the bills. Win a manufacturer franchise in R&D to sell new cars, then add EVs, certified pre-owned and nationwide online sales.
- **Grocery stores:** start with a neighborhood market. Very high volume on margins of a few percent. Shoppers are price-sensitive, so the money is in fresh food, the bakery, the store brand and the pharmacy. Delivery sells nationwide once you research it. Superstores come later.
- **Hotels:** start with a roadside motel. Hotels are expensive to build and cheap to run, and a new hotel takes about a year to fill. Booking sites take a commission until you build your own direct booking site. You can expand into inns, airport and downtown hotels, resorts and convention hotels, and you can sell franchises.
- **Clothing brand:** start with an online store and one collection. Like sneakers, but factory orders take three months, styles go stale faster, and there are more lines to launch: hoodies, denim, activewear, outerwear, dresses and a designer capsule. Limited drops work here too.
- Each new industry has its own sites, R&D tree, suppliers, rivals, wording, events and achievements. The 5-year goals in the bootstrapped and lean challenges scale with each industry's size.

**Bug fixes in this update:**
- A pending decision about a location you had closed or sold (for example, a rival poaching that location's manager) could crash the decision dialog. Pending decisions are now checked and dropped once they no longer apply.
- Buying a rival brand counted its headquarters and ignored its inventory, so the balance sheet no longer balanced. Fixed.
- The price **–/+** buttons always moved by 5¢, and typed prices were capped at $99. The step now scales with the price ($100 steps for cars), and the cap scales with the product.
- The Operations price row for online grocery sales only showed in coffee. It now shows for every industry that has an online channel.
- Industry achievements (like "100,000 pairs") could unlock in the wrong industry. They now unlock only in their own industry.
- Big tickets show as dollars, not dollars and cents, in the monthly estimate.

**Pacing check:** the balanced bot makes its first profit around months 4–9 in store industries. Strong 5-year challenge runs end in the millions to tens of millions. A 15-year career with steady expansion compounds into the hundreds of millions, which is the scale where an IPO opens up (years 6–10).

### Update: delegation, company stages and the advisor
**Delegating to your executive team.** People → *Delegate to your executive team* has switches for each executive's jobs. A job can only be switched on once that executive is hired. Each month they act on what they own, and the Month in Review lists what they did.
- **CMO:** sets the marketing budget and channel mix, and adjusts prices every couple of months from a sales forecast. Pricing is not delegated for app companies.
- **COO:** sets staffing to demand, renovates worn locations, opens new locations when cash allows (never on credit), and pitches drink shelves.
- **CFO:** renegotiates supplier contracts once a year for 1–3.5% off, keeps the credit line in order, pays off expensive loans early, and takes an emergency loan in a crisis.
- **CTO:** starts research and launches finished products when cash allows.
- **HR:** hires a manager for each location that has none and gives raises to keep unhappy staff from quitting.
- More skilled executives make better calls. Each executive cuts spending when cash is tight. Screens your team runs show a note with a **Take it back** button.
- Executives are paid a lot. A full team pays for itself in big companies but can sink a small chain. Delegate when you can afford the salaries.

**Company stages.** Your company grows through five stages: Startup, Small business, Growing company, National company and Corporation. The stage is set by revenue over the last 12 months, scaled to each industry's size. Store count and going public can also move you up. Reaching a new stage makes the news.
- Some decisions only appear at certain stages: a family loan and local press for startups; consultants, exclusive supplier deals, executive poaching and stadium deals for growing companies; ransomware, naming rights, activist investors (public companies only), regulators and a senator's hearing for big ones. Angel investors, grants and small-business awards stop once you outgrow them.
- Other decisions scale with you. A bad review becomes a viral post and then a national story. A charity asks for more. A slip-and-fall suit can become a class action.

**The advisor.** HQ has an *Advisor: ideas to grow* card with your current stage and up to five suggestions, ranked by how much they matter. Examples: add staff when you are turning customers away, renovate worn locations, adjust prices, raise marketing, expand, start R&D, launch finished products, pay off expensive loans, franchise, go public, hire or delegate to executives, and fix stockouts. Many suggestions have a button that does the job at once. Others open the right screen. **Hide** puts a suggestion away for six months.

### Update: five save slots
- You can keep up to five games at once. Each game has its own slot and autosaves there every month, after changes and when the page closes, so starting a new game no longer replaces the one you were playing.
- A new game (or a pasted or imported save) goes into the first empty slot. When all five are full, the game asks which saved game to replace.
- **Continue** on the menu opens the game you played last. **Load game** shows all five slots, with the company, industry, date, value and when it was saved. You can load or delete a slot there.
- In a game, **Save / Load** can also copy the current game into another slot as a snapshot you can return to later. You keep playing in your own slot.
- Older saves carry over: the old autosave moves into the first empty slot, and the old manual slots 1–3 stay where they were.

### Update: delegation that reports back, manager raises, clearer alerts
- **Every delegated job reports each month.** On People → *Delegate to your executives*, each job shows a ✓ with what the executive did, or a short reason for holding off: nothing needed, waiting for cash, a cash crisis, or a review that is not due yet. Screens your team runs show the same status line.
- **Fixes to delegated jobs.** An audit (a scenario per job where the job clearly needed doing) found that R&D, product launches and expansion waited for six profitable months. Hiring the executive pushed that figure negative, so a new CTO or COO could sit idle for half a year. With at least five months of costs in the bank, they now act. HR also hires a manager for the location you run yourself, and pays a recruiting firm when nobody good applies.
- **New Head of HR job: Manager raises.** It keeps every manager paid at or slightly above market, gives ambitious managers a raise before they go 15 months without one, and acts at once when a manager is close to quitting.
- **Clearer alerts.** The "Turning customers away" alert used to put a red ! on Operations almost every month in food, grocery and hotels, with no explanation on that screen. Now a short-staffed location is a warning (urgent only when a lot of demand is lost, and informational when your COO runs staffing). A location that is simply full is a note pointing to Locations. Each screen lists its own alerts at the top, and hovering over a ! on the menu shows why it is there.

### Update 1 of the expansion plan: executive reviews and seasons
This is the first of six steps; all six are now in the game.

**Annual executive reviews.** Every December, each executive who has been on the job for six months gets a review of one to five stars, with the reasons spelled out.
- **What counts:** results in their area:
  - COO: customer satisfaction, equipment condition and growth.
  - CMO: change in awareness, against marketing spend.
  - CFO: interest costs and cash cushion.
  - CTO: R&D finished and products launched.
  - Head of HR: staff morale, culture and managers who quit.
- Activity on the delegated jobs and skill also count. A CTO given no R&D to run is not blamed for it.
- **Choices:** a bonus (two months of salary), a 6% raise, keep, a warning, or letting them go. A suggestion is marked for each.
- **Effects:**
  - Bonuses and raises lift morale.
  - Strong performers who get nothing sulk.
  - A warning often makes a weak executive step up, and sometimes backfires.
  - Everyone with decent morale gains a little skill each year.
  - For public companies, the board loses confidence if you reward a poor executive, and approves when you replace one.
- **Where:** the review opens after December's Month in Review. Past results are on the People screen. If you ignore a review for a month, everyone simply keeps their job.

**Seasons you can see and plan for.**
- **Season ahead:** a card on the HQ shows the next six months (peak, busy, normal, slow, quiet), explains why your industry's year looks that way, and says what to do next.
- **Seasonal opportunities:** a fall menu (coffee), a summer food festival (food), a New Year sign-up promotion (gyms), conference block bookings (hotels), a year-end sales event (cars), holiday catering (grocery), back-to-school campaigns and holiday pop-ups (sneakers, clothing), summer cooler placement (drinks), New Year app-store lists (apps), and street festivals. Each arrives in its own month.
- **Delegated jobs plan for the season:** the COO now staffs for the coming month instead of the month that just ended (a bug fix), and the CMO adds a pre-season marketing push before busy months and spends less before quiet ones.

**Fix.** Paying off a loan could leave a few cents that vanished without being paid, which slowly unbalanced the balance sheet. A delegated CFO's repeated prepayments made this show up. Fixed.

### Update 2 of the expansion plan: regional directors and the organization chart
**Regional directors.** The US is split into four regions: Northeast, West, Midwest and South.
- **When:** once you run three locations in a region, a search firm can find you three director candidates for it.
- **What a director does for a chain:**
  - Coaches every manager in the region: higher ratings and better morale.
  - Steps in where a location has no manager, so shift leads perform better.
  - Slows equipment wear in the region.
- **Jobs you can hand over:** a director can hire managers and handle manager raises for their region. They take that region off your Head of HR's plate, and HR keeps the rest.
- **Brands:** sneakers, clothing and drinks get regional sales directors instead. Once you sell in three cities of a region, one makes marketing there up to 25% more effective. Apps sell everywhere at once, so they have no regions.
- **Like executives:** directors are paid like executives, want raises, grow a little each year and may quit if unhappy.
- **New events:** a rival tries to poach your director, and your director pitches a regional push.
- **Advisor:** the HQ advisor suggests hiring a director, and handing over the region's jobs, when it makes sense.

**Organization chart.** The People screen now opens with a chart of who reports to whom:
- You.
- The executive team, with vacant seats shown.
- The regional directors, with each region's locations and managers.

### Update 3 of the expansion plan: suppliers and the supply chain
**Choosing a supplier.** Every company buys its main goods from one named supplier, chosen from three per industry on a new Supply chain card at the bottom of the Operations screen:
- **Budget:** about 7% cheaper. Misses deliveries often, and customers notice the quality.
- **Standard:** fair prices and dependable deliveries.
- **Premium:** about 7% dearer. Almost never misses a delivery, and quality lifts satisfaction.

In thin-margin industries the price gaps are smaller (cars, grocery, clothing, sneakers, hotels), so one choice does not sink or make the business. Switching suppliers costs a setup fee.

**Contracts.**
- **Spot prices:** pay the market's commodity price each month.
- **Fixed for 1 or 2 years:** lock today's price for a 2–3% premium. Breaking a fixed contract early costs a fee.

**Shortages.** A supplier can miss deliveries. The next month then costs more (rush orders) and loses some customers.
- Startups barely notice a shortage. They bite from the Growing stage on.
- A backup supplier costs about 1.5% more on goods and takes most of the sting out.
- Owning a supplier, bought from Deals as before, halves the risk.

**Delegation, events and advice.**
- A delegated CFO now also locks in fixed prices when commodity prices are normal or low.
- New events: your supplier raises prices (accept, push back or lock a 2-year deal), and a budget supplier goes bust.
- The advisor suggests a backup supplier after repeated shortages, and a fixed contract when prices are low.

### Update 4 of the expansion plan: going international
**Where and when.** Once you are a Growing company, a new International tab on the Locations screen opens four world regions:
- Canada
- Western Europe
- East Asia
- Latin America

Each region is shown with its market size, local costs, currency, import tariff (brands) and how well your industry fits there. For example, car dealerships and grocery chains travel poorly to Europe and Asia, while sneakers sell well in East Asia.

**Two ways in.**
- **Local partner:**
  - Chains get a master franchisee who opens locations and pays you 5% of their sales.
  - Brands get a distributor who buys at wholesale.
  - Cheap to start, slow to grow, and little risk.
- **Your own operation:**
  - A local office with monthly costs. Chains then build their own locations at local prices.
  - You keep all the revenue and carry all the costs, so expect losses in the first year or so.
  - Local marketing (none, steady or heavy) builds your name faster.

**What drives results.**
- How well your US business runs: foreign locations earn like your US ones, adjusted for local incomes and costs.
- Your presence there compared with home, which grows over time up to the region's fit.
- The currency: when the dollar is strong, foreign sales are worth less at home.

**Events.** Currencies jump and slump; trade disputes add tariffs on brands (absorb them, raise prices, or set up local production for good); and partners ask for a bigger share (agree, refuse and risk losing them, or buy them out). You can buy out a partner or pull out of a market at any time.

**Fix.** If an annual review let an executive go while a decision about them was still waiting, that decision could crash. Fixed.

### Update 5 of the expansion plan: customer segments
**Who your customers are.** Every city now has four kinds of customers:
- **Budget:** low prices above all.
- **Mainstream:** fair prices and standard quality.
- **Premium:** the best quality, and happy to pay for it.
- **Business:** reliability, convenience and many locations. What this means depends on the industry: business travelers for hotels, office workers for coffee, teams for apps, fleet buyers for cars.

Richer cities have more premium buyers, poorer ones more budget buyers, and big cities more business buyers.

**Targeting.** A new Customers card on the Marketing screen shows how well your prices and quality fit each group, what targeting each would do, and who actually buys from you.
- **Aim at one group:** if you fit what they want, more of them choose you (up to about 13%) and your marketing works harder.
- **A poor fit backfires:** aiming premium prices at budget shoppers costs you customers.
- **Business customers** also care about your supplier's reliability and how many locations you have.
- **Everyone** (the default) is neutral, so existing games play exactly as before.
- **Limit:** you can change your target every three months.

**Events and advice.**
- Each target brings its own events: a corporate account (business), a luxury magazine feature (premium), and a rival's price war (budget).
- The advisor points out a group you already suit, and warns when you are aiming at the wrong one.

### Update 6 of the expansion plan: divisions and legacy
**Holdings.** Once your company reaches the third size stage, a Holdings screen appears. From it you can own other businesses as separate divisions.
- **Start one** in any industry you are not already in. You put in seed money, and it loses money for a year or two while it grows.
- **Buy one:** a fresh list of businesses for sale appears each year. Each comes with its own president and some cash.
- **Presidents:** every division needs one. Hire from three candidates, or replace one later. A division without a president drifts.
- **Strategy:** set each division to grow (reinvest everything), balanced, or harvest (send most of the profit up to you).
- **Money:** you can invest more or sell a division. Dividends and sale gains show on your P&L as "Division dividends & gains", and division value counts toward your company's worth.
- **Events:** buyout offers for a division, and a division in trouble.

**Legacy and succession.** You now have an age and a leadership style.
- **When:** from age 55 (or after 20 years in charge) you can hand the company to a successor.
- **Who:** one of two family heirs, a sitting executive, or an outside CEO from a search firm (reliable, but costly).
- **What changes:** you keep playing as the new CEO, whose skill and style nudge sales and costs. Heirs keep the family stake, minus 20% estate tax on personal wealth.
- **The clock:** a health scare can force the question, and by 75 succession is due.
- **Your record:** the career summary counts generations and divisions.

### Update: easier to read
- **Text:** no text is smaller than 12px. Grey labels and secondary numbers are brighter and pass the 4.5:1 contrast standard on every panel.
- **Price boxes** on Operations fit their numbers, show a "$" and line up. Market prices have thousands separators.
- **Charts** redraw at the width they actually get, so axis labels stay 12px and dates never overlap. Map labels stay 12px too.
- **Wide tables** scroll inside their card instead of spilling past its edge.
- **Narrow windows** (down to 1024px): three- and four-column layouts drop to two columns, and the top bar hides Net worth rather than wrapping. Tabs and buttons never break mid-word.
- **Dropdowns and tooltips** are larger, and keyboard focus is outlined.

### Update: founder and brand identity
**New-game flow:** Mode → Industry → Hometown → Founder → Brand → Review.

**Founder.**
- **Name:** shown in the papers, the org chart and the Hall of Fame. Your heirs share the surname.
- **Age:** 24 (less cash, a long career ahead), 34, or 46 (more cash and skill, succession sooner).
- **Personality:** seven to choose from. Each has an upside and a downside and lasts only while the founder runs the company. Tested against bot games so no single choice dominates.
  - *Balanced*
  - *Charismatic:* marketing works harder, executives cost more.
  - *Frugal:* lower overhead, slightly unhappier staff.
  - *Risk-taker:* bigger loans, higher interest.
  - *Workaholic:* more productive staff, faster wear.
  - *Perfectionist:* happier customers, costlier goods.
  - *Dealmaker:* better funding valuations, cooler rivals.
- **Two new backgrounds:**
  - *Engineer:* R&D 25% faster and 10% cheaper.
  - *Franchise Insider:* franchising opens earlier and signs faster. Only offered for industries that franchise.
- **Quick-start presets:** six, such as the Bootstrapper, the Heir and the Operator.

**Brand.**
- **Name:** name ideas that suit the industry, plus optional endings like Co., Group or & Sons.
- **Tagline and ticker:** a tagline that appears in your first headline, and a stock ticker reserved for your IPO.
- **Logos:** eight shapes, 22 symbols (or your initials), three styles (solid, outline, two-tone) and two colors, with a custom color picker.
- **Live preview:** large logo, how it looks in the game, and a newspaper mock-up.
- **Shortcuts:** *Surprise me* randomizes everything. Brand-and-founder profiles can be saved and reused.
- **Rivals:** now get varied logos too.

**Review:** a summary with Change links, plus difficulty and seed.

**Rebranding.** From the Marketing screen, once a year.
- A new look is cheap and gives a small reputation boost.
- A new name costs more, and customers forget about 15% of what they knew while they learn it.

### Update: deeper R&D and full franchising
**R&D: 24 to 29 projects per industry** (up from 12).
- **Chains:** basic projects lead to bigger ones. The tech tree reads left to right in five columns: Foundations, Next step, Advanced, Expert and Breakthrough. Each card says what it needs and what it leads to.
- **Stage gates:** many new projects open only when your company reaches a stage: Small business, Growing, National or Corporation. Stages count once reached, so a bad year never takes research away. The month review names the projects that just opened.
- **Breakthroughs:** every industry has at least one big, risky stage-4 project at the end of a chain, such as the robotic espresso bar → next-gen café platform, or the self-lacing smart shoe.
- **Research programs**, shared by every industry:
  - *R&D tax credits:* all projects 15% cheaper.
  - *Innovation lab:* one more R&D team.
  - *Patent portfolio:* licensing income worth 0.4% of revenue.
  - *Skunkworks:* projects 25% faster and more likely to succeed.
  - Franchise industries also get a *Franchise operations manual* and a *Franchisee portal*.
- **Rush:** finish a running project in about half the remaining time for 50% more on what is left. Once per project.
- **Screen:** filter chips (Ready, In progress, Locked, Done) and a lab summary.

**Franchising** (coffee, food trucks and restaurants, gyms, hotels).
- **Who signs:** your quality standards screen applicants automatically, or you review each one yourself. In review mode more people apply, of every kind, and each applicant shows experience, quality, fee and a deadline. A new COO job, *Franchise screening*, can do the reviewing.
- **Area developers:** applicants who pay 80% of the fee up front for each of 3 to 5 units in one region. The units open over the following year.
- **Owner happiness:**
  - *How it works:* every unit tracks what its owner keeps after costs, your royalty and the ad fund. Owners judge that against your own stores.
  - *Happy owners:* bring in more applicants, and the best buy a second unit.
  - *Unhappy owners:* walk away after a few bad months.
- **Support:**
  - *Training center:* new units start better, training costs half, and quality creeps up.
  - *Field consultants:* paid per open unit; quality climbs and owners are happier.
  - *Ad fund:* 1 to 3% of franchise sales buys local ads in their cities.
- **Buy back and refranchise:**
  - *Buy back:* turn a franchise into a company location.
  - *Refranchise:* sell one of your own locations (open a year or more) to a franchisee for close to book value.
- **Four new franchise events:** the owners organize for a royalty cut, a franchisee says a new company store is taking their customers, a star franchisee wants an area deal, and an inspection fails at a weak unit.
- **Balance:** after 15 years the balanced bot's value is about 3% higher and it has about 18% more franchises than before. Area developers and repeat buyers are offset by owners walking away.

### Update: investment firm and patch notes
**Investments screen** (new sidebar entry, key `0`). Found an investment firm with your own money and manage other people's money next to it.
- **Getting personal money:** a firm costs $250K of *personal* cash. Before an IPO, a private company can now pay an **owner's draw**: you keep your ownership share and outside investors get the rest.
- **Five strategies:**
  - *Index:* tracks the EMX index, 0.2% fee, steady money.
  - *Growth:* high-beta stocks, 1% + 10% of gains.
  - *Value & dividend:* steadier stocks, 0.8% + 10%.
  - *Hedge fund:* the best businesses, with half the fund shorted against the index. 2% + 20%, judged against 5% a year.
  - *Venture:* startups you pick yourself. 2% + 20%, judged against 10% a year; money is locked up.
- **Fees:** the management fee is charged monthly on outside money only. The performance fee is charged each December above the fund's high-water mark. Higher fees slow the money coming in.
- **Investor flows:** beat your benchmark and money pours in; lag it and investors pull out. The firm's reputation moves with your results.
- **Who picks the stocks:** a fund follows its strategy, a hired portfolio manager (skill, style and salary; can be poached or fired) adds or loses return, or you switch to manual and trade stocks yourself. Funds can never hold your own company.
- **Team:** research analysts (better managers and sharper startup scores), a compliance officer (fewer and cheaper regulator visits) and investor relations (more new money). If the firm runs short, the gap comes from your personal cash; after three months in a row the staff are let go.
- **Venture deals:** new startups pitch every quarter (seed, Series A, Series B) with team and traction scores. Lead the round or take a half or quarter share. Startups are marked monthly; failures can come after six months and exits after about eighteen.
- **Your money:** invest in or withdraw from your own funds (no fees on your own money), pay yourself from the firm or put money in, and close a fund to return everyone's money. Firm value, firm cash and your fund stakes all count toward net worth.
- **Events:** a pension fund mandate (more money for a fee cut), a rival poaching your star manager, a regulator examination, an insider tip that can lead to a probe, and fund of the year. **Achievements:** Fund Manager and Billion Under Management.

**Patch notes** on the main menu: every update so far, version by version, plus a clearly labelled list of ideas being considered next.

### Update: real estate, more of the world, the board and your own life
Every item on the planned list except a phone layout (the game is built for a desktop screen).
- **Real estate** (Locations → Real estate tab):
  - Buy the building under any location, with cash or a 70% mortgage over 20 years. Prices are a year's rent divided by a cap rate that follows interest rates (higher in recessions).
  - Owned locations pay no rent. Upkeep is about 1.2% of the building's value a year, and values drift with the property market.
  - Sell a building, or sell and lease it back: you get the cash and pay market rent, locked for five years. Closing or moving an owned location breaks no lease.
  - Investment property: four new listings every quarter (retail, office, apartments, warehouse), up to 12 properties. Rent, occupancy, upkeep and a renovation (8% of value, once every three years, +12% rent) all play a part. Mortgages up to 65%.
  - Half of your buildings' value and all of your investment property count toward valuation and appear on the balance sheet.
- **More of the world:** Australia & New Zealand, the Middle East, India and Africa. They open to national companies that already run one first-wave market. Each region has a taste note and a fit for every industry.
- **Investment firm, part two:**
  - *Bond funds:* 0.4% fee; prices rise when rates fall (about a six-year duration).
  - *Private equity:* 2/20. Buy companies outright, with 0%, 50% or 70% debt. Choose a plan for each (grow, cut costs, buy smaller rivals) and sell after a year. Debt is paid from the company's own profits, and too much of it can sink one.
  - *Fundraising:* venture and private equity funds are locked up and raise money once a year. A $75K roadshow; the size depends on reputation and track record.
  - Up to five funds.
- **Founder screen** (key `[`):
  - *Lifestyles:* Frugal to Lavish, paid from personal cash. If money runs short, you cut back automatically and sell possessions.
  - *Possessions:* homes, a sports car, art, a yacht and a private jet, each with upkeep and a value that rises or falls.
  - *Wellbeing:* holidays and possessions raise it; staff morale follows it.
  - *Foundation:* at least $1M; the endowment grows and grants 5% each December to education, health, climate, your hometown or the arts. Grants feed reputation, culture, morale or customer satisfaction.
  - Nothing costs money until you first act on the Founder screen.
- **The board of directors** (People screen):
  - *Seats:* each investor with 5% or more gets a seat (up to four); a listing adds two shareholder seats. You can appoint up to three independent directors (a search fee plus a yearly retainer).
  - *Agendas:* each director cares about growth, profit, cash, reputation or staff.
  - *Quarterly meetings:* the board reviews the quarter and asks for two promises. Keep a promise and confidence rises; miss it and confidence falls further; decline and it dips a little. Skipping the meeting costs confidence too.
  - *Effects:* confidence scales funding-round valuations (−15% to +15%) and moves shareholder satisfaction for a public company. Below 30, the board blocks new rounds. If outside investors own most of a private company, a year of quarters below 30 (ending under 25, and at least a year after their last investment) gets you replaced.
- **Events:** a pension fund bids for your property, a big tenant leaves, a roof needs repair, the press notices your lifestyle, burnout, a charity gala, the board demands a CEO coach, a famous executive offers to join the board.
- **Achievements:** Landlord, Around the World, Barbarian at the Gate, Philanthropist, Promise Keeper.

### Update: labor unions, lawsuits, spin-offs and sandbox
Every item on the planned list. Each update added a new idea to the *Coming next* list in the patch notes.
- **Labor unions** (People screen):
  - *Organizing drives:* three months of morale under 42 (likelier with below-market pay, or with a union elsewhere in the company) can start a drive. The vote comes three months later; over 50% support forms a union.
  - *Your moves:* listening sessions ($5K, support −6, morale +8), labor consultants ($15K, support −12, morale −4, reputation −1, and a 30% chance of an unfair labor practice charge), or voluntary recognition (goodwill in later talks).
  - *The contract:* one master contract for all union locations, renegotiated every three years. The union asks for a raise of roughly 1–4.5% on top of market pay. Accept, meet halfway or hold firm at no raise; the last two can fail and start a strike. Union pay can't be cut below the contract floor, and severance doubles.
  - *Strikes:* union locations run at 20% of staff capacity, with reputation and morale falling each month. Give in, offer a middle deal or wait them out; mediators settle at half the demand after six months.
  - *Labor stance:* neutral; cooperative ($1,500 a month per union location, happier union staff, better odds in talks); or hard line (fewer drives, lower morale everywhere, tougher talks).
- **Lawsuits and a legal team** (Finance screen):
  - Seven kinds of case: customer injury, wrongful termination, wage-and-hour class actions, product liability, contract disputes, patent claims and consumer class actions. Claims scale with company size.
  - Each case has a claim, an offer to settle and a trial date 5–10 months out. Settle, counter at 60% of the offer (twice at most), hire expert witnesses (+10% odds) or go to trial, where damages run 50–130% of the claim.
  - Legal teams: no counsel, a law firm on retainer ($4K a month), general counsel ($18K, once you are a Small business), or an in-house team ($45K, once you are a Growing company). Better teams mean cheaper fees, better odds and fewer suits.
  - Liability insurance covers injury and product claims above a $25K deductible.
  - With the Patent portfolio research project, you can sue a rival who copies you, license the patent, or let it go.
- **Spin-offs** (Holdings screen): a division at least a year old and worth about $15M can list on the exchange at $20 a share (6% fees). Sell 20%, 50% or 100%. Keep the rest as a company investment, or hand it to the owners (your share goes to your personal account). The market index is adjusted so it doesn't jump.
- **Sandbox mode** (main menu): starting cash ($25K to $10M before industry and founder adjustments), 0–6 rivals, rival aggression (calm to ruthless), the economy (normal cycle, endless boom, long recession, wild swings), random events (off, few, normal, many), bad luck (gentle, normal, harsh) and bankruptcy on or off. Sandbox games are marked in the Hall of Fame; achievements from them are not kept.
- **Fixes and balance:**
  - Stocks your company owns now count toward its valuation.
  - The board is slower to oust a founder: it takes four low quarters, confidence under 25, a minority founder stake and a year without new investment.
  - A sneaker drop whose shipment was delayed by a shortage now releases when it arrives, instead of getting stuck and blocking every later drop.
- **Events and achievements:** contract talks, strikes, labor board charges, a fair-employer award, patent infringement; Common Ground, Untouchable and Spin Doctor.

### Update: government contracts, loyalty, stock options, mergers and a cleaner layout
The four planned features plus a review of every screen. Each feature added a new idea to the *Coming next* list in the patch notes.
- **Screen layout review:**
  - Every card has a fold arrow next to its title. Screens with three or more cards get *Collapse all* and *Expand all*. Folded cards are remembered between sessions.
  - Location managers (People): a compact view with one row per location, sorting (opening order, name, weakest manager, unhappiest) and a *Needs attention* filter. Big companies start in the compact view.
  - The hiring pool picks the first location without a manager for every candidate, and has its own compact view.
  - The HQ *To do* list groups repeated alerts into one line ("3 locations have no manager: …"), puts problems first and shows the first eight. Alerts name the exact location (city and neighborhood).
  - History: the year-by-year table shows each year's company value. *Key moments* loads 30 at a time.
- **Government contracts** (Operations screen):
  - Tenders arrive from cities once you are a Small business, from states at Growing company, and from federal agencies (defense, veterans, postal) at National company.
  - Each tender shows its monthly value, term, expected margin, rival bidders and the date it is decided. Bid low (−10%, better odds), fair, or high (+12%). Preparing a bid costs money.
  - A bid team (contracts manager $6K/month, government affairs office $20K, lobbying firm $55K) improves your odds, handles more contracts at once and helps you pass audits. Lobbyists draw more scrutiny.
  - Contracts pay a fixed amount, so inflation eats the margin over time. The agency rates your performance from satisfaction, morale and reputation. Below 40 brings a warning; three warnings cancel the contract and hurt your reputation and track record.
  - Audits can force repayments. Agencies may ask for extra scope. Good work earns a renewal at today's prices.
- **Loyalty programs** (Marketing screen):
  - A punch card, a rewards app (Small business) or a paid club (Growing company), named for your industry.
  - Rewards can be stingy, standard or generous. A program fills up over about ten months. Members visit more often (up to +14%), rate you higher and, at gyms and apps, cancel less. A club also earns membership fees.
  - Rewards are booked as cost of goods and the program as overhead.
  - Rivals may copy your program, which cancels part of your edge. Ending a program annoys members, and a big app or club can be breached.
- **Stock options** (People screen):
  - Every grant is tracked: priced at the company's value on the day, a four-year vest with a one-year cliff, and taken from your stake.
  - Swap 20% of an executive's pay for options. Give a retention grant every two years. Start a manager option plan, or grant options to all staff once a year (this dilutes every owner).
  - Unvested options lift morale and make quitting much less likely. A leaver hands back what hasn't vested.
  - After an IPO, or once the company has tripled in value since a grant, executives sitting on a fortune may cash out and leave.
- **Mergers** (Competition screen, Growing company):
  - Merge with a rival worth a fifth to one and a half times your company. It's paid in shares: its owners get their share of the combined value plus any premium (0–35%) and take board seats.
  - Its locations, customers and net cash join you; a merged brand lives on as a sub-brand that slowly hands its customers to yours. Bankers charge a fee either way, and a rival that says no won't talk for a year.
  - Afterwards you choose whose culture wins: yours, theirs or a blend.
- **Fixes:**
  - Stock that came over in a brand acquisition is no longer booked as a fresh inventory purchase.
  - Investment firm tests no longer depend on a seed that happened to go bankrupt.
- **Events:** contract renewals, scope changes, whose culture wins after a merger.

### Update: seasonal pop-ups, succession planning, product recalls and trade shows

- **Seasonal pop-ups** (Locations screen, stores and goods brands):
  - Open a kiosk, a pop-up shop or an event stand in any city for one to six months. Setup is a fraction of a full site's cost (8–15%), the lease is short, and the crew is seasonal.
  - You can run one pop-up per company stage plus one, up to four at once. Each has its own buzz: events draw the biggest crowds for the shortest time.
  - When the season ends you get a verdict (strong, promising or weak) and an estimate of what a full site there would earn. You can make a pop-up permanent for 85% of a full build, or close it early.
  - Goods brands gain awareness in the city while it runs. Drinks and apps run pop-up events instead.
- **Succession planning** (Holdings screen, from age 45, after ten years in charge, or once you're a growing company):
  - Name a successor: one of your children, one of your executives, or an outside CEO-in-waiting (search fee and a richer salary).
  - Train them by shadowing you (free), rotating through jobs, an executive program, or running a region or division. Promote them as their readiness grows, from named successor to president and COO, then co-CEO, then CEO.
  - A well-prepared handover costs little. A rushed one dents sales for a year, can drive executives away and hurts morale. Rivals may try to poach an outside candidate, and you can stay on as chair for two years. The new CEO's first two years are judged against the market.
- **Product recalls** (Operations screen):
  - Now and then a defect turns up: minor, serious or dangerous. You choose to recall in full, fix it quietly (cheaper but riskier), or wait.
  - Defects that come out on their own cost more: a forced recall at 1.3 times the cost, fines, lost reputation, possible lawsuits, and a mark on your government contracting record.
  - A quality program (inspections or a lab) makes defects rarer and catches them earlier.
- **Trade shows** (Marketing screen):
  - Three shows a year per industry: a regional fair, a national show and a world-class summit. The bigger shows are open only to bigger companies.
  - Book a table, a booth or a pavilion, then pick a goal: find buyers (contracts for 6–12 months), launch something (awareness and reputation), or scout (a look at rivals' numbers plus manager and executive candidates). A strong showing may win Best in Show.
  - Cancel two or more months ahead to get half the cost back.
- **Fixes:**
  - Random events no longer pick a pop-up as their location. When a pop-up closes, any fixtures added to it are written off, so the books still balance.
  - A rival's poaching offer for your successor no longer charges the retention bonus twice.
- **Events:** found defects and successor poaching attempts. The old generic product recall and trade show events are retired.

### Update: opening hours, weather and disasters, customer reviews, celebrity endorsements and R&D part two

- **Opening hours** (Locations screen, stores only):
  - Six plans: short, standard, extended, late night, 24/7, and peak season (extended in busy months, standard otherwise). Set every location at once or each one separately; new locations start on the company default.
  - Longer hours raise the pull on customers (by industry) and staff and equipment capacity. They also raise wages (up to 1.46 times for 24/7), fixed overhead, wear, and lower morale.
  - Limits: food trucks stay at extended or less, 24/7 coffee needs a drive-thru or airport site, 24/7 gyms need the keycard access project, and 24-hour gym formats are always open.
  - Each option shows an estimated monthly profit change, with advice for locations turning customers away or sitting empty. The COO can review hours each quarter.
- **Weather and disasters** (Operations screen):
  - Eight hazards (hurricane, flood, blizzard, tornado, wildfire, earthquake, heat wave, ice storm), each with a season and a risk level for 25 cities. Weather has its own dice, so it doesn't change the rest of a seeded game.
  - A storm hurts demand across the city, closes locations for part of the month (gyms lose members instead), damages buildings and costs repairs. Some industries gain: drinks in heat waves, car dealers after hurricanes, grocers in blizzards.
  - Insurance: property cover (65% of damage) or full cover (90%, plus half the lost business). Premiums rise after claims and are forgiven after two quiet years. An emergency plan cuts closures by 30%.
  - Hurricanes are forecast a month ahead (board up or ride it out). After major storms you can donate, discount or focus on reopening.
- **Customer reviews and ratings** (Marketing screen):
  - Each location, or a brand's product, builds a star rating from satisfaction. New reviews come in with every month's customers, and old ones slowly fade.
  - Once there are enough reviews, a rating changes the customers a location attracts, from -14% to +8%. Rivals are rated too.
  - The card lists what reviewers complain about (quality, waits, value or staff), recent review quotes and a fix for each problem. An owner or a community manager can answer reviews.
  - Events: a one-star review going viral, rivals review-bombing you, and an offer of fake five-star reviews (the review sites may catch you, with a fine).
- **Celebrity endorsements** (Marketing screen):
  - A roster of five or six stars, refreshed every six months: rising stars, household names and (for bigger companies) A-listers. Each has a type with an industry fit, a fame score and a personality (steady, wild card, on the rise, past their peak, loyal).
  - Signing fee up front, then a monthly fee that follows your sales and fame. The pull is highest in the first two months and wears thin over the contract.
  - A collab (brands) or appearance tour (stores) gives two strong months, once every six months. Fame drifts, and a rising star can break out mid-contract.
  - Scandals: drop them (free with a morals clause, otherwise up to three months' buyout), stand by them, or pause the campaign. Renewal talks start two months before the end, and rivals may bid for your star or sign their own.
- **R&D part two:** 12 more projects per industry (40–45 each), a new product for every industry, four shared lab programs (university partnership, open innovation, a second lab, moonshots), and a compact tree view.
- **Fixes:**
  - Effects added after the books close (from events and storms) now take effect the next month and last their full length. Before, they expired before ever applying.
  - The satisfaction breakdown on each location now fills in.

### Update: four new industries (bakeries, salons and barbershops, car washes, craft breweries)

Fourteen industries now. The four new ones:

- **Bakery** (store, visits): one neighborhood bakery to start. Bread, pastries and coffee, then cakes, lunch, gluten-free, pies, cookies and merch. A central bakery unlocks wholesale bread sold nationwide. Sites: street, farmers market, downtown, suburb, mall and bakery-café. Franchising is available.
- **Salon & barbershop** (store, visits): stylists are the capacity (each serves about 190 appointments a month). Cuts, color, styling, retail, then barbering, nails, scalp treatments, kids' cuts, extensions and a private-label line sold in stores. Sites: strip mall, barbershop, downtown, suburb, mall and day spa.
- **Car wash** (store, members): unlimited wash clubs paid monthly, with churn around 5%. Single washes, vacuums, ceramic coatings, detailing, quick lube, pet wash, fleet accounts and a national wash app. Sites: express tunnel, in-bay, highway, suburb, urban and mega tunnel. Big build cost, low running cost.
- **Craft brewery** (brand, shelf): three channels (grocery and liquor stores, bars and restaurants, big-box and warehouse clubs), a brewhouse that grows from 7 barrels to a production campus, and ten beers including hazy IPA, sour, barrel-aged stout, seltzer, alcohol-free and canned cocktails.
- Each has 41–43 R&D projects across all five stages, with a breakthrough at the end, and a research-unlocked product (laminated pastries, brow and lash bar, express interior, canned cocktails).
- 21 new industry events, plus shared events (festivals, catering, inspections, suppliers, heat waves, delivery fees, can shortages) extended to the new industries.
- All per-industry systems cover them: names, logos and taglines, opening hours (not breweries), weather effects, suppliers, segments, international fit, loyalty programs, government contracts, pop-ups and brand events, recalls, trade shows, celebrity fit, divisions, spin-offs, seasons and help. Eight new achievements.
- Fix: the shelf model's capacity card now uses each industry's own wording and units.

### Update 1.18.1: pop-ups that fit your business

- Boards: angel and pre-seed backers (like the ones an app studio starts with) no longer take board seats; priced rounds, mergers and an IPO do. A new board's first meeting waits until the next quarter. Old saves with an angel-only board drop it.
- A review of every shared event for industry and timing. Store-only events no longer reach brands and apps, food-safety events skip car dealers and car washes, and supplier events skip apps. Seasonal events (holiday party, summer interns, tourist season) only fire in their season, and early-company events wait a few months.
- Event titles and option labels can now depend on the industry. The viral bad review, make-good offers, influencer offers, breakdowns, raise requests, lawsuits, green criticism and payment outages all use industry wording.
- Fixes: two events shared the id `recall` (car dealers could see the drinks version); the old generic winter storm is retired in favor of the weather system.

### Update 1.19: pet care, child care, video game studios and theme parks

Eighteen industries now. The four new ones:

- **Pet care** (store, visits): grooming, doggy daycare and food and supplies to start; boarding, training, cat grooming, a vet clinic and hydrotherapy through R&D; pet insurance sold nationwide. Starts with one grooming shop.
- **Child care centers** (store, members): full- and part-time tuition paid monthly, low churn, back-to-school signups in August and September. New centers open with part of their capacity already enrolled from the waitlist (`presale`). Starts with one storefront center.
- **Video game studio** (brand, users): reuses the app model with player wording (`appWord:'game'`). In-game store, season passes, expansions, esports, a mobile edition and engine licensing.
- **Theme parks** (store, visits): very seasonal and capital-heavy (`goalScale:5`). Sites range from a family fun center to a destination resort. Sites can now carry an overhead multiplier (`ovh`), so a fun center doesn't pay a full park's overhead.

Each has 42 or 43 R&D projects, a research-unlocked product, 25 new events in total, two achievements and entries in every per-industry table. Engine changes: `isApp(s)` replaces app-studio-only checks so game studios behave like apps, `ind.startMembers` replaces the hard-coded 800 starting members, and `satA` adjusts location satisfaction from events.

### Update 1.20: inspections, delivery apps, sponsorships and a training academy

- **Inspections** (`INSPECT`, `SAFETY_TIERS`, `inspectionsMonth`): food, hotel, child care, pet care and theme park locations are inspected about once a year on their own dice. Score = crew skill, condition, morale, manager ops rating, safety program and academy, plus noise. A/B/C/F grades scale location attraction (`gradeMult`: 1.03/1/0.95/0.85). An F closes the location for part of the month (capacity modifier) with a fine and a re-inspection next month; a second F closes it for the month and may bring a lawsuit. Rivals fail too, and lose customers in that city.
- **Delivery apps** (`DELIVERY_TIERS`, `bookDelivery`): extra revenue = in-store revenue × lift × industry fit × maturity. Commission is charged on 1.35× the orders, because regulars switch to the app too. Rate negotiation needs 8+ locations; the own app and fleet needs a national company.
- **Sponsorships** (`SPONSOR_KINDS`, `sponsorMonth`): team, festival (May through August, one-off), pro team (growing company) and naming rights (national). Each adds awareness in its city monthly; naming rights add a little everywhere. Championships and scandals happen on their own dice. Exit fee = half the fee for up to six months.
- **Training academy** (`ACADEMY_TIERS`, `acadFx`): multiplies crew skill growth, adds manager rating growth, promotion odds, morale and inspection points; the focus adds satisfaction, productivity or more leadership growth.

Three events (`delivery_hike`, `inspector_tip`, `team_pitch`), four achievements and advisor suggestions. All new state is created lazily, so old saves load unchanged.

### Update 1.21: game launches, new rides, waitlists and catering

- **Game launches** (`GAME_KINDS`, `gameMonth`, `launchGame`): update, expansion (small business) and sequel (growing company). Progress per month = team speed (engineering FTE) / months. The budget is booked as R&D. Trailers add hype (decays 4%/month, capped at 60%). Review score = 68 + app quality + noise, minus rushing, crunch and excess hype. Launch multiplies players by `boost × score factor × (1+hype)`, books copy sales to existing players, raises app quality and awareness, and adds a churn modifier for great or poor reviews. A late project raises the `game_late` decision.
- **Rides** (`RIDE_KINDS`, `ridesMonth`, `rideMult`): cost is a share of the park's equipment value, booked as capex. On opening, a permanent draw multiplier (capped at +45%, halved after 72 months; water rides follow the season), extra capacity via `capMult`, and two novelty modifiers. Construction in May to October takes 8% of capacity.
- **Waitlists** (`ind.waitlist`, members market): signups take from the waitlist first (70% of it a month); unmet demand joins at 55% (30% with a fee); the list decays 18% a month. Tours multiply demand; the sibling discount cuts churn 15% for 2.5% of revenue.
- **Catering** (`CATER_TIERS`, `bookCatering`, `cateringMonth`): office orders = in-store revenue × rate × fit × reputation; contracts come from the `catering_offer` decision, with a monthly chance of a botched order.

### Update 1.22: Modern Ledger look

- **Theme tokens** (`:root`): warm paper surfaces (`--bg`, `--panel`), ink text, semantic status colours with tinted backgrounds (`--good-bg` etc.), a fixed chrome colour (`--primary`, deep green) and a serif heading font (`--serif`). A "Modern Ledger theme layer" at the end of the stylesheet styles the sidebar, top bar and headings.
- **Accent**: `accentFor` now darkens bright company colours (perceived luminance at most 108) so links, outlines and highlights stay readable on paper.
- **Navigation**: `NAV_GROUPS` adds group headings to the sidebar; they shrink below 860px of height and hide below 760px.
- **Icons** (`ICONS`, `ico()`): one stroke icon set for the sidebar, advisor ideas (by `area`) and icon buttons, replacing emoji.
- **Design rules**: checked against a UI/UX rule set (contrast 4.5:1, text at least 12px, targets at least 24px, pointer cursors, one primary action per screen, selection not shown by colour alone, reduced motion, pausable ticker).
- **Charts**: series colours in UI code mapped to deeper equivalents; gridlines lightened.

### Update 1.23: Themes, dark mode and Settings

- A **Settings** menu, opened from the sidebar or the main menu. Choices are saved in the browser (`businessEmpire.settings`) and apply to every save slot.
- **Six themes**: Modern Ledger (default), Ledger Dark, Broadsheet, Terminal, Poster and Executive desk. Themes are `html[data-theme]` CSS blocks that override the colour, type and radius tokens, plus a few component rules. Chart series and gridline colours are now CSS variables, so every chart follows the theme. Ledger themes and Executive desk keep the company colour as the highlight (lightened on dark themes and darkened on light ones). Broadsheet, Terminal and Poster use their own fixed highlight.
- **Display options**: text size (zoom on the main area, pop-ups and menus), a compact layout, and shortcut-key hints on or off.
- **Effects**: news ticker, counting numbers, confetti and the crisis glow can each be turned off. Animation can be reduced in the game alone (`data-motion="reduce"`).
- **Gameplay**: an optional check before ending a month.
- Every theme was audited for 4.5:1 text contrast on 11 screens.

### Update 1.24: Original theme and light/dark mode for every theme

- The **Original** theme (the pre-1.22 slate look) is back as one of six themes.
- Theme and mode are now separate settings: `html[data-theme]` picks the look and `html[data-mode=light|dark]` picks the mode. Shared dark-mode rules (tags, row hover, overlays) live under `html[data-mode=dark]`. Each theme adds its own tokens for its other mode.
- New modes: Original light, Broadsheet dark, Terminal light, Poster dark and Executive desk dark. Ledger Dark became Modern Ledger's dark mode. Settings saved by 1.23 are migrated.
- The mode is a toggle: a sun or moon button in the top bar and on the main menu, a switch in Settings, and the **M** key.
- Fixed highlight colours (Broadsheet, Terminal and Poster) have a value for each mode. Company colours are darkened for light mode and lightened for dark mode.
- All 12 theme and mode combinations pass the 4.5:1 text contrast audit on 11 screens.

### Update 1.25: the whole planned list

- **Board promises**: a 28-promise pool (`PROMISES`), each with a minimum stage (`st`). `drawProposals` offers three per meeting, weighted by the members' agendas, and skips promises offered at the last two meetings.
- **Four industries** (22 in all): `airline`, `brokerage` (franchisable), `trucking` (store/visits) and `streaming` (brand/users). Each has research, products, events (`air_*`, `rb_*`, `tr_*`, `st_*`), achievements and entries in every per-industry table.
- **Product launches** (`planLaunch`, `teaser`, `launchMonth`): three sizes, up to three teasers, a hit chance, pre-orders and a `launch_slip` decision.
- **Awards night**: removed in 1.29 (see below).
- **Price wars** (`startPriceWar`, `warMonth`): a rival undercuts you in one city. Responses are match, ignore or out-quality, plus a truce offer. The rival's pricing AI follows the war.
- **City hall** (`permitCheck` in `openLocation`, `hallMonth`): the relationship with each city sets the odds of a permit delay. Council meetings, expediters and ballot measures.
- **Mobile ordering** (`startMobile`): a platform (12% fee) or your own app (five months to build).
- **Esports** (`esMonth`) for game studios and **park hotels** (`hotelMonth`) for theme parks.
- **Second business** (`p.sis`, `sisMonth`): one hands-on business in another industry from stage 2. Sales and costs post to `extraRevenue`/`extraCogs`; marketing and managers use `payNow`. Unit costs sit in `divCost` so the balance sheet holds. Executive focus (0, 15 or 30%) applies each exec's skill and costs the main company `attract`. Satisfaction moves the shared `p.rep`. It can be sold (or a buyer may offer: `sis_offer`) or handed over as a division (`sisToDivision`).
- **Settings**: `followOS` (`prefers-color-scheme` with a change listener; switching by hand turns it off), a `custom` theme built from five colours per mode plus a typeface (derived tokens set inline, with a contrast warning), `cvd` (Okabe-Ito chart and status colours, with hatching on negative bars), and Web Audio sound (`playRegister`, `playBell`, brown-noise ambience) with three volumes.
- **Custom HQ**: up to four pins saved in the game (`S.dash.pins`). Hidden cards are remembered per browser (`UIP.dashHide`, keyed like the collapse state).
- **Fix** (also shipped as 1.24.1): `<html data-mode>` matched the wizard's `[data-mode]` buttons in the main click handler, so a click on empty space opened the main menu. The handler now ignores the root element.

### Update 1.26: angel buyouts

- `buyOutAngel(s, i, frac, who)` buys half (`frac` 0.5) or all of an angel's stake (round `Angel` or `Pre-seed`) while the company is private. `angelPrice` is the larger of fair value × 1.25 (`ANGEL_PREMIUM`) and 1.2 × what they paid. Starting pre-seed angels have no recorded amount, so they are treated as investing at a $1.5M round.
- `who:'co'`: the company pays. Cash and `books.equityIn` go down by the price, the shares are retired, and every other holder scales by 1/(1−stake). `who:'me'`: the founder pays from `s.founder.cash` and the stake moves to `cap.founder`.
- `angelBuyWhy` blocks public companies, angels who invested less than 12 months ago, and missing cash. The buy-out dialog is opened from Finance → Ownership. New achievement: `angel_out`.

### Update 1.27: saves, feel and keyboard (from the game-dev skills in `.agents/skills`)

Each change came from one of the skills, checked against the running game.
- **Saves** (`save-systems`): `packSave`/`unpackSave` in the engine compress a save with an LZ dictionary coder that packs 15 bits into each stored character (codes 32–32799, no surrogates). It is about 17–21% of the JSON size: a 30-year, 892-franchise game goes from 2.6 MB to 450K characters. Saves start with `BEZ1`; `deserialize` still reads plain JSON (old saves, exports, pastes) and refuses `version` above `SAVE_VERSION`. Old slots are packed in the background at startup. `saveTo` reports failures (`saveState`): a **Not saved** button in the top bar and the Saves window with a storage meter. A spare copy of the current game (`backup`) is written each January and offered when its slot fails to load. It is the first thing dropped when storage runs out. Autosave runs just after the new month is drawn (`saveSoon`).
- **Money** (`roblox-simulator-economy`'s rollover rule): `fmtMoney` rounds before choosing K/M/B/T, so 999,950 shows as $1M rather than $1000K. It now has trillions.
- **Sound** (`audio-design`): every sound goes through a master gain and a limiter. Sliders are squared (`sndGain`), with factors that keep the old default volumes. The context is suspended in a hidden tab, and the register varies in pitch and level. A losing month plays a dull drawer instead of the bell.
- **Feel** (`game-feel`): `monthFeel` gives tiered feedback. Every month there's a cash-change pop (`cashPop`) and a matching sound. A record month (12+ months old, profitable, at most every 6 months) gets a bigger pop, and milestones keep the confetti. `lowMotion()` turns off the count-ups and confetti and keeps the pop still.
- **Keyboard** (`game-ui-ux`, `web-game-playtest`): `openModal` focuses the main button, or the dialog itself when there is no safe default. Tab is trapped in the dialog, and focus is restored on close. Held keys (`e.repeat`) act once. Enter or Space on a button reached with Tab (`:focus-visible`) activates it instead of ending the month.
- **Layout** (`web-game-playtest` at 1280×720 and 1024×600): the setup summary with Back and Next is sticky, and so is each dialog's button row.
- **Performance** (`performance-optimization`): with the 30-year game, each screen draws in 7–78 ms and End Month plus redraw takes 44–108 ms, so nothing needed changing.

### Update 1.27.1: full checkup

A whole-game diagnostic: lint of both scripts, a 15-year stress run of every industry with every bot (invariants: finite numbers, balanced books, cash reconciliation, a 100% cap table, a save round trip each game), every event option in every industry, saves made by 13 past versions (1.14 onward) loaded and played for three more years, a click-everything browser run across all 22 industries, and a sweep of every screen in every theme at 1280×720 and 1024×640.
- **Saves**: `unpackSave` trimmed the stored text, and packed text can end in a space (the coder's zero padding), so about 1 save in 30 failed to load with "save data is cut short". The data was intact. Loading no longer trims the end, the decoder reads missing trailing padding as zeros, and `lzPack` ends every save on a visible character.
- **Old saves**: `fillNewProducts` prices any product the industry gained after the save was made (a pre-1.17 car dealer had no tire price and went NaN). `weightedPick` treats NaN or negative weights as 0, so a bad weight can no longer select the last event in the pool.
- **Decisions**: `resolveDecision` refunds the cost and closes the decision if an option throws. `bd_coach` and `activist` cope with a missing board or listing.
- **Balance**: brewery `minVel` (sales per store before a retailer drops you) was set in six-packs at drinks-brand bottle levels, about 5× too strict in dollar terms. Every placement was dropped, and 88% of well-run breweries went bankrupt. It is now 3 / 1 / 21, which puts beer's sales per store at the same multiple of the bar as drinks (median 0.76× vs 0.77× over 18 months). A test in `tests/industries.js` guards it.
- **UI**: in any table that scrolls sideways, the action column (buttons, pickers) is pinned to the right edge (`position:sticky`). An edge shadow appears when there is more to scroll (`.tbl-scroll.over`). Before, Hire, Interview, Open, sign and Propose buttons on six screens needed sideways scrolling at 1024 px, and some did at 1280. The compact hiring table wraps names and, below 1240 px, shows rating numbers without bars. Loan terms show the rate on a second line. The top bar sheds low-priority items (`fitTopbar`) rather than clip End Month. The Terminal theme's header-bar buttons, links and stars are readable. Star colours pass contrast. A dialog ends the tour.

### Update 1.28: balance across industries

The 1.27.1 checkup found that ten years of sensible play left a coffee chain worth about $3M and a brokerage close to $1B. Balanced-bot runs (16 games per industry, 10 years, hometowns rotated) traced the gap to a few causes, each fixed at the source:

- **One store could not pay for a second.** A coffee café earns about $6K a month before company costs, and marketing, head office and events took about $5K of that. A second café cost $250K+. Games that did not get lucky early stalled for years, took rescue money and ended with the founder voted out. Coffee build-outs are cheaper (220K → 170K), and so are event costs for the smallest companies (below).
- **Event costs were regressive.** `E$` floored at 1× (one store), so a single café paid the same $15K lawsuit as a chain of five. It is now `0.7 × (revenue / 60K)^0.65`, clamped to 0.5–15: about 30% cheaper for one store, about the same mid-size, a little dearer for the largest. Customer lawsuits (`slip_lawsuit`), the biggest single drain (59% of event costs in coffee), now scale with open locations.
- **Inspection spiral.** A failed store was re-inspected every month, and each repeat fail closed it for the month, which lowered the next score. Re-inspections after a fail now get +12 for fixing what was cited.
- **Runaway industries.** Stores in pet care, cars, brokerage, trucking and bakery paid for themselves in 7–12 months, and franchising snowballed from there. Build-outs rose (pet care 240K → 340K, cars 0.9M → 1.3M, brokerage 1.0M → 1.6M, trucking 1.8M → 2.6M, bakery 250K → 330K), along with pet care overhead and wages and trucking wages.
- **Clothing** locked its cash in three months of stock. Lead time is now two months, like sneakers.
- **Game studios** needed a third more developers per player than apps (`perFTE` 30K → 38K).
- **Brewery** came out above drinks after the 1.27.1 shelf fix. Brewer wages $21 → $24.
- **Venture boards** (industries with `funding`) no longer penalize a loss while revenue grows more than 5% a quarter (`ventureGrowth`).
- **Difficulty ratings**: `INDUSTRY_LEVEL` rates every industry Easy, Medium or Hard with a reason, shown on the setup screen.

The test bot now plays like a sensible owner, since a bad measuring stick gave bad conclusions. The balanced bot trims marketing when its stores are full, renovates stores below 72% condition, starts checklists after a C or F grade, and at board meetings promises only what the company already delivers. It used to accept every promise and miss 70% of them.

Balanced bot, median company value after 10 years (16 games each; ended = bankrupt or ousted):

| | before | after | ended before → after |
|---|---|---|---|
| coffee | $3.38M | $29M | 19% → 13% |
| food | $29.6M | $24.1M | 19% → 13% |
| gym | $82.5M | $116M | 0% → 0% |
| sneakers | $22M | $24.7M | 0% → 0% |
| apps | $22.4M | $25.9M | 19% → 19% |
| drinks | $114M | $142M | 19% → 13% |
| cars | $17.8M | $355M | 31% → 13% |
| grocery | $29.9M | $66.9M | 25% → 13% |
| hotels | $3.73M | $31.3M | 13% → 0% |
| clothing | $23M | $46.9M | 44% → 19% |
| bakery | $199M | $208M | 13% → 6% |
| salon | $153M | $174M | 0% → 0% |
| carwash | $32M | $86.9M | 0% → 6% |
| brewery | $311M | $157M | 13% → 19% |
| petcare | $339M | $257M | 0% → 6% |
| daycare | $23.4M | $71.6M | 0% → 0% |
| gamedev | $0 | $26.1M | 94% → 25% |
| themepark | $59.4M | $93.3M | 0% → 0% |
| airline | $57.6M | $84.5M | 0% → 0% |
| brokerage | $424M | $77.6M | 13% → 6% |
| trucking | $487M | $283M | 0% → 0% |
| streaming | $0 | $27.3M | 75% → 19% |

The "before" column was measured with the old bot, so it mixes the game changes with the bot's better play. Spread of medians: from $0 (game studio) and $3.4M (coffee) up to $487M (trucking) before; $24M (food) to $355M (cars) after, about 15×. Cars, brokerage and grocery stay split between big winners and stalled dealers or stores, and are rated Hard or Medium.

`tests/balance.js` and `tests/cities.js` now fail on regressions: bankruptcy and best-of-field bounds for the long coffee run, and no hometown where the balanced bot goes bankrupt in more than 2 of 6 games. `tests/industries.js` checks every industry has a rating and that five-year values stay within 60× of each other.

### Update 1.28.1: accessibility and code checks

Two free tools now run with the tests. Install them once with `npm install`; the game itself still needs nothing installed. Without them, the two tests print SKIPPED.

- **`tests/a11y.js`** runs [axe-core](https://github.com/dequelabs/axe-core) in Chromium (Playwright) over the main menu, patch notes, every career-setup step, all 14 game screens in all 6 built-in themes in both light and dark, and the common windows. It fails on any serious or critical finding and on any colour-contrast failure. `--all` also lists moderate and minor notes, which never fail the test.
- **`tests/lint.js`** runs ESLint on the game's two scripts: no undefined names, no unused variables, no duplicate keys, no unreachable code.

The first runs found:

- **Unlabelled controls (72 places).** Most sliders, number boxes and dropdowns sat next to a visible label that was not tied to them. `nameControls()` now runs in the same pass that wraps wide tables (after every render of `#main` and the window). It names each unlabelled control from what a sighted player reads: a `data-tip`, the field's `<label>`, the text just before it, its placeholder, the button it goes with ("Start a foundation: amount"), its table row and column, or the card title. Blank table headings get screen-reader-only text.
- **Links told apart by colour only (every theme).** Links inside text are now underlined.
- **Faded locked R&D cards** (`opacity:.55`) dropped text below 4.5:1. They keep the dashed border and "locked" tag at full strength.
- **Sideways-scrolling tables** could not be reached by keyboard. When a table overflows, its wrapper gets `tabindex=0`, `role=region` and a name.
- **Logo pickers**: names now include the initials drawn in the logo. The news ticker is a named region, the menu screen is a `main` landmark, and the newspaper page buttons keep their colours in dark themes.
- **ESLint**: 43 findings, all leftovers: unused helpers (`strikeOn`, `unionWageFloor`, `celebMonthly`, `deltaPct`, an old game-over screen, an unused law-firm name list), unused locals, and a duplicate `rnd` key. Each was checked first in case it was a feature that never got wired in. None was. Seeded games before and after give byte-identical states (44 games × 48 months).

`BE_UI.themes()` and `BE_UI.look(theme, mode)` were added for the sweep. They switch the look without saving it.

### Update 1.28.2: the page jumping when you click

**Cause.** `renderScreen()` saved `#main.scrollTop`, rebuilt the screen, and restored the scroll position before `updateOps()` filled in the Operations live estimates (`#ops-est`, about 300px). The estimates then grew above the view, and Chrome's scroll anchoring (`overflow-anchor:auto`) moved the view down by the same amount to keep the visible content still. As a result, every click below the estimates on Operations landed about 293px further down. `tests/scroll.js` reproduced it: 17 jumps on 1.28.1.

**Fix.**
- The scroll position is restored only after the screen is complete, including `updateOps()` and `updateMkt()`.
- `holdClickedCard()` keeps the clicked section where it was. A capture-phase click listener records the section's key and its position on screen. After a redraw, the scroll is adjusted so that section sits in the same place, even when content above it changes (a project starts, an alert clears).
- When folding a long section near the bottom leaves the page too short to scroll that far, a blank tail (`#main::after`, height `--tail`) holds the place. It is removed once it scrolls out of view, and whenever you switch screens.

`tests/scroll.js` scrolls nine screens halfway down, clicks up to 14 buttons inside sections on each (with a fresh copy of the company each time), and fails if the clicked section moves more than 8px on screen. It needs Playwright and prints SKIPPED without it.

### Update 1.29: rich lists, tidier screens and the planned list

**Removed.** The awards night (`awardsMonth` and its constants), CEO of the Year and the trophy achievements. `yearlyAwards` is now `yearlyRankings`. Trade-show prizes and chamber-of-commerce events stay: they are things that happen to real businesses.

**Rich lists** (`richMonth`, `richList`, `rivalFounderWorth`). `s.rich` holds about 440 national and 60 hometown people with a fortune, age, source and market beta, on its own random stream so other outcomes are unchanged. Once a year fortunes move with the stock market plus noise and mean reversion; people age, estates pass to "The X family", and new money arrives near the cut-off. The Capital 400 snapshot is taken in September (`RICH_NATIONAL_MONTH`) and the "City 50" in March. Rival founders hold 30 to 70% of their companies. Snapshots keep the top 25, the people around you and up to six rival founders; lists older than three years are trimmed to their top 10. News, Rankings & rich lists has sub-tabs, year arrows and a rank chart. Five achievements replace the trophies.

**Layout.** `OPT_CARDS` lists, per screen, the cards you need now and then. `gatherOptional()` moves them into a folded "More on this screen" grid at the bottom; a card whose title carries a warning pill stays open. An active price war stays at the top of Competition.

**Quality of life.** Scroll memory per screen (`scrollMem`), rewind (`pushHist`/`restoreHist`, four monthly snapshots in `<slot>.hist`, off in challenges), year in review (`yearReviewData`), HQ order and saved layouts (`UIP.dashOrder`, `UIP.dashLayouts`), five text sizes, theme codes (`BE1-` + base64), spoken alerts (`speak`), generative music (`MUS`, three moods) and "Report a problem" (`showReport`, with the last errors).

**Economy.**
- Franchise saturation: `frSaturation(s,c,cityId)` multiplies a franchise unit's traffic by `(room/n)^0.45` when a city has more than `frRoom` units (about one per 1.2 million people, at least two). Owned stores are not affected.
- Venture buyouts: `isBuyable` covers angels and venture rounds (not IPO, rescue or merger shares). `buyPremium` by round (Seed 1.4, A 1.5, B 1.6, later 1.7), a floor of 1.5 times the money in, 18 months after investing. `syncBoard` removes the director.
- Secondary sales: `secondarySale(s,frac)` sells 5 to 25% of the founder's stake at 80 to 90% of the valuation to a new "Secondary" investor, once a year, while private. Board members' confidence drops a little.
- Price war allies: `allyCands`, `askAlly`. An ally adds 0.12 to the attacker's monthly chance to give up and gets an attraction boost; when the war ends, `p.pacts` keeps that rival out of the city for 24 months (`pactBlocks` in the rival AI). Opening there yourself breaks the pact (`pactCheck`).
- Industry guides: `GUIDES` per industry and `showIndGuide(id)` on the setup screen, with a one-year `runBotGame` sample.

**Industry mechanics** (`industryMonth`).
- Airlines: `buySlot` (busy airports only, up to four, +6% capacity and +3% attraction each), `saleLeaseback` (55% of the base's equipment as a `kind:'lease'` loan over 96 months), `setRouteMix` (leisure, business or mixed; changes the peak and off-season pull).
- Streaming: `greenlight` four kinds of series, paid while filming; `seriesOdds` from the quality tier, reputation and the recommendation level; hits add attraction for a year and cut churn. `recUpgrade` (three levels, up to 12% less churn).
- Trucking: freight offers every few months (`freightState`); a contract adds attraction in one city. `freightOnTime` falls when loads wanted exceed what the trucks can haul; late months cost a fee, and too many end the contract.
- Brokerages: `s.homes.heat` moves with changes in interest rates plus noise and sets national demand (up to ±14%); open houses (`setOpenHouse`) add attraction, more in a cold market.

**Second business, part two.** `p.sis` and a new `p.sis3` share one shape; functions take `k` (`'sis'` or `'sis3'`). Each has three rivals (`sisComp` turns awareness and satisfaction against their strength into a sales factor from 0.8 to 1.2), five research projects (`SIS_RND`) and local events (`sisEvents`). A third business needs a Big company and a second with three units and six profitable months. Selling the second moves the third into its place.

**Lint.** `no-redeclare` is now on: two functions in one script with the same name silently replaced each other (the new industry guide was hiding behind the existing rules page).

### Update 1.29.1: the People screen not opening

**Cause.** `renderPeople()` picks a default store for the hiring list: the first store without a manager, or else the one with the weakest manager. The fallback sorted every location by `avgR(l.manager)`, including seasonal pop-ups, which never have a manager, so `avgR(null)` threw. It only happened when every regular store had a manager and a pop-up was running, which is common once HR hires managers for you. The click on People switched the menu highlight, then `renderScreen()` threw before replacing the page, so the previous screen stayed up. The fallback now ranks only managed locations and can return nothing.

**Safety net.** `renderScreen()` catches a screen that throws while drawing and shows a "This screen hit a problem" card with a Report a problem button. The error goes into `errLog`, so the report includes it.

**Test.** `tests/screens.js` builds 13 companies (a new one, five-year games in ten industries, and three where every store is managed and a pop-up is open) and clicks every side-menu item with real mouse clicks. It fails if a click is blocked, anything throws, the menu does not switch or the fallback card shows. On 1.29 it fails on People in all three pop-up cases. It needs Playwright and prints SKIPPED without it.

## Tests
```bash
node tests/engine.test.js 60 30   # determinism, reconciliation, perf, save round-trip, migration of old saves, finance/people and expansion actions, bot balance
```

```bash
node tests/industries.js          # all twenty-two industries × every bot: no NaN, no negative stock, price sanity, each signature mechanic, backgrounds, v3 save migration
```

```bash
node tests/cities.js              # all 25 hometowns: player and rival economics after 24 months
```

```bash
node tests/balance.js 180 20      # every bot strategy on the same seeds: bankruptcies, best of field, valuation at 5 and 15 years
```
```bash
node tests/events.js              # every event and every option in every industry runs without errors
```

```bash
node tests/market.js              # index, IPO flow, cap table, corporate actions, trading, books balance, hostile bids
```

```bash
node tests/challenge.js           # every scenario ends and scores, daily challenge is deterministic, retire and career summary
```

The last two need the dev tools (`npm install` once; the accessibility sweep also needs Playwright with Chromium). Without them they print SKIPPED.

```bash
node tests/lint.js                # ESLint on the game's scripts: undefined names, unused variables, duplicate keys
```

```bash
node tests/scroll.js              # clicking inside a section never makes the page jump (needs Playwright)
```

```bash
node tests/screens.js             # every side-menu screen opens with a real click in 13 kinds of company (needs Playwright)
```

```bash
node tests/a11y.js                # axe-core on the menu, setup, every screen in every theme (light and dark) and common windows
```

```bash
npm test                          # everything above, stopping at the first failure
```
The engine is the `<script id="engine">` block in `index.html`. It never touches the DOM, so the tests pull it out and run it in Node.
