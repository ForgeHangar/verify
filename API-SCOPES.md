# Exchange API Scope & Permission Matrix (`v0.14.13`)

> **Release Verified:** `v0.14.13` (`2026-12-27`)

Forge Hangar is **100% non-custodial, local-first, spot-only software**. Exchange API keys are never sent to Forge Hangar servers, and withdrawal, deposit, transfer, or margin permissions are **never requested and explicitly blocked/warned against**.

---

## 1. Current Public Build: Free Open Paper Beta (`v0.14.13`)

| Exchange | API Keys Required? | Endpoints Used | Permissions |
| :--- | :---: | :--- | :--- |
| **Kraken** | **NO (Zero Keys)** | Public REST (`api.kraken.com`) & Public WS (`ws*.kraken.com`) | Unauthenticated public market data only (tickers, OHLC candles, product metadata) |
| **Coinbase Advanced** | **NO (Zero Keys)** | Public REST (`api.coinbase.com`) & Public WS (`advanced-trade-ws.coinbase.com`) | Unauthenticated public market data only |
| **Binance.US** | **NO (Zero Keys)** | Public REST (`api.binance.us`) & Public WS (`stream.binance.us`) | Unauthenticated public market data only |

> **Paper-Beta Channel Lock & Zero-Key Guidance:** In `paper-beta` builds, `desktop/build-info.json` inside the ASAR-integrity-verified `app.asar` unconditionally pins `FORGE_BUILD_CHANNEL=paper-beta`, gating live API routes and low-level execution functions (`startLiveBot`, `placeTrackedOrder`, `addKrakenOrder`) fail-closed with `HTTP 403` *(live code remains gated inside the shared bundle rather than deleted from source)*. You do **not** need any API keys to test all 17 strategies, Market Lab, or Live Chart — and although the Exchanges tab retains an optional read-only portfolio-view form (with trading keys disabled), **we explicitly advise beta testers NOT to enter any exchange API keys — not even read-only keys — into an unsigned pre-LLC beta.**

---

## 2. Future `v1.0` Live Mode: Exact Minimal Scopes (Spot-Trade-Only)

When commercial Live Mode launches in Stage 3 (`v1.0`, after LLC formation, legal review, EV code signing, and third-party security auditing), Forge Hangar enforces **least-privilege, trade-only spot scopes** stored locally inside the user's Windows DPAPI vault:

| Exchange | Minimal Required Scopes (Live Mode) | Explicitly FORBIDDEN / Never Requested |
| :--- | :--- | :--- |
| **Kraken** | `Query Funds`, `Query Open Orders & Trades`, `Query Closed Orders & Trades`, `Create & Modify Orders`, `Cancel & Close Orders` *(plus optional read-only `Query Ledger Entries` only if you want auto-reconstructed avg cost on deposits / instant buys)* | **Deposit Funds, Withdraw Funds, Transfer, Margin, Futures, Earn / Staking, Export Data** |
| **Coinbase Advanced** | Coinbase CDP `View` + `Trade` permissions only (spot read + spot order execution) | **Transfer (`Transfer` unchecked), Withdraw, Send, Fiat Deposit/Withdrawal, Margin/Perpetuals** |
| **Binance.US** | `Enable Reading`, `Enable Spot & Margin Trading` *(see Binance.US note below — spot endpoints only; margin hard-blocked in app)* | **Enable Withdrawals, Internal Transfers, Universal Transfer** |

> **Why Binance.US's toggle says `"Enable Spot & Margin Trading"`:** Binance.US does not offer a separate spot-only checkbox in its API settings — it uses a single combined toggle named `Enable Spot & Margin Trading` on Binance.US's dashboard (Binance.US does not offer margin trading to retail US accounts, and Forge Hangar hard-blocks every margin endpoint in code).

---

## 3. Built-In Live Execution Safety Locks (Enforced in Engine)

1. **Zero Custody:** Forge Hangar never holds, pools, deposits, or withdraws funds. Your coins stay inside your own regulated exchange account.
2. **Trade-Only Keys Still Carry Trading Risk:** Even without withdrawal permission, any trade-capable key can place unwanted orders or incur fees if misused or compromised — always start with a dedicated small spot sub-allocation, IP-restrict keys where supported, and keep long-term holdings on a cold hardware wallet.
3. **Scoped Order Ownership & Available-Balance Isolation:** Bot cancellations only cancel **Forge Hangar-owned orders** (leaving manual orders untouched unless you explicitly trigger account-wide Panic Halt), and exchange balance readers separate `Available` free funds from balances already `On Hold` in other open orders.
4. **Dead-Man's Switch Hygiene:** Pausing a live bot explicitly disarms exchange dead-man's switches (e.g. Kraken `timeout=0`) so resting orders behave predictably.
5. **Local Spend Caps & Dry-Run Validation:** Server-side per-order and per-bot USD caps, `validate=true` pre-flight dry-runs, strict bot-owned inventory tracking (a bot can never sell coins it didn't start with or buy), partial-fill sell cancel refund precision, and staged max-loss halts.
6. **Recommended User Exchange Hardening:** Always enable **Withdrawal Address Whitelisting** (and **Kraken Global Settings Lock**) on your exchange account.
