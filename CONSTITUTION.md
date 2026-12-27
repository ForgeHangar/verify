# Forge Hangar — Public Engineering & Legal Constitution

These non-negotiable guardrails govern every design decision, feature, UI text, marketing claim, and release of **Forge Hangar** (`FORGEHANGAR`).

---

## 1. Non-Negotiable Legal & Regulatory Guardrails

### 1.1 Stay 100% Non-Custodial (Never Touch User Funds)
- Never hold, pool, custody, transmit, deposit, or withdraw customer funds.
- Support only **trade-only spot API keys** (explicitly warning/blocking Withdraw, Deposit, Transfer, and Margin permissions).
- Never add internal wallets, fiat on/off-ramps, or user-to-user transfers.

### 1.2 Flat Software Licensing Only — Never Performance Fees or Managed Accounts
- Monetize solely via flat software license purchases (and optional flat companion/service fees).
- **Never** charge a percentage of profits, AUM fees, trading volume markups, or hidden spreads/commissions.
- **Never** pool user accounts, run managed accounts, or implement copy/mirror-trading that pushes trades without the user individually configuring and starting their own bot.

### 1.3 User-Configured Execution Tool Only — Never Financial Advice
- Every bot executes strictly on parameters reviewed, chosen, and started by the user (pair, range/triggers, budget, stop-loss/max-loss, paper vs. live mode).
- **Never** auto-pick coins for live trading, auto-start live bots without explicit user confirmation, or present outputs as personalized financial, investment, or tax advice.
- Strategy templates and presets are strictly **editable starting templates** based on public market data — never recommendations to buy or sell.

### 1.4 Honest Marketing & Verification Rules (FTC / SEC / CFTC)
- Clearly label every backtest, synthetic stress test, and paper run as **Simulated / Paper / Hypothetical Results** — never present simulated gains as live results.
- Never claim *"guaranteed profits," "risk-free," "passive income guaranteed,"* or *"money printer."*
- Never fabricate reviews or cherry-pick winners while hiding losing market regimes or fee drag.

### 1.5 Prohibited Market Abuse & Asset Scope
- **Spot crypto only.** Margin, leverage, futures, perpetuals, and options remain disabled.
- **Never** enable wash trading, spoofing/layering, coordinated pump-and-dumps, or front-running. Respect exchange rate limits, tick/lot precision, and official Terms of Service.

### 1.6 Tax Clarity & Stage 3 Pre-Commercial Gate
- Provide clean Live-only tax CSV exports (Koinly, CoinTracker, Generic) with explicit notice that automated spot trades are generally taxable events and Forge Hangar does not provide tax advice.
- **Before accepting `$1` from any customer (Stage 3):** (1) Form US LLC with Registered Agent; (2) US fintech attorney review of product, Terms of Service, Risk Disclosure, Refund Policy, and Privacy Policy; (3) Ship EV Code-Signed installer; (4) Enforce OFAC/sanctions geo-compliance via Merchant of Record checkout.

---

## 2. Mandatory Security, Reliability & Math-Proof Locks

### 2.1 10,000-Run Math-Proof & Immutable Ledger Gate
- No strategy graduates out of *Coming Soon* without **`>= 10,000` simulated runs and `0` accounting discrepancies** across invariants `INV-01` through `INV-08`, pinned by 64-bit SHA-256 engine prefix hashes in `bot-verification-ledger.json`.
- Non-engine releases must leave all core engine files and the verification ledger 100% untouched.

### 2.2 Zero-PII Opt-In Telemetry, Anti-Leaderboard & Strict Live/Paper Partition
- Community Math Lab telemetry is strictly **OFF by default** (`0` bytes sent when OFF).
- Never publish win-rate, `#1`, or return leaderboards in Community Math Lab (`PAPER MATH TELEMETRY · NOT RETURN RANKING`).
- Strictly separate **Live (`LIVE · REAL FUNDS`)** vs. **Paper (`PAPER · SIMULATED`)** balances, stats, and tax exports — never blend simulated dollars with real funds.

### 2.3 Paper-Beta Build-Channel Lock & Local Security Defaults
- Public Paper-Beta builds (`FORGE_BUILD_CHANNEL=paper-beta`) enforce a build-time channel lock gating Live execution paths OFF fail-closed (`HTTP 403`; live modules remain gated inside the shared bundle until Stage 2 physical compile-time stripping), enforce `5/5` `@electron/fuses` hardening, and require click-through Paper-Only EULA acceptance.
- Embedded server binds strictly to `127.0.0.1` with Origin/Host/`Sec-Fetch-Site` CSRF & DNS-rebinding guards, strict CSP headers, and `httpOnly` + `SameSite=Strict` cookies.
- Every release must pass `typecheck`, `lint`, `next build`, full isolated `npm test` (100% passing — currently `671/671`), `npm audit --omit=dev` (`0` vulnerabilities), secrets scanning (`0` secrets), and independent adversarial QA review.
