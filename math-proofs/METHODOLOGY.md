# Verification Methodology, Accounting Invariants & Fill Realism

This document explains **exactly** what Forge Hangar's *"10,000-run verified · 0 accounting discrepancies"* claim means — and how any developer or trader can independently audit our CSV outputs in Excel or Python.

> **Important Disclosure:** Mathematical accounting verification proves that our engines conserve cash, crypto inventory, fees, slippage, and P&L without bugs or lookahead bias. It does **NOT** guarantee profitable trading in live markets. Every strategy can lose money in unfavorable regimes — which is why we also publish losing `-45%` Flash Crash stress runs right alongside Bull and Sideways runs.

---

## 1. The 8 Mandatory Accounting Invariants (`INV-01` – `INV-08`)

Every strategy in [`bot-verification-ledger.json`](./bot-verification-ledger.json) must pass **10,000 deterministic simulation runs** across 4 test buckets (`core-historical`, `reverse-replay`, `monte-carlo`, `adversarial`) with **`0` failures** across all 8 invariants before graduating out of *Coming Soon*:

| ID | Invariant | Mathematical Check |
| :--- | :--- | :--- |
| **`INV-01`** | **Equity & P&L Conservation** | `endingEquity === quoteBalance + baseBalance * markPrice` AND `endingEquity === startingEquity + realizedPnl + unrealizedPnl` (net of fees & slippage, zero double-counting) |
| **`INV-02`** | **Non-Negative & Finite Balances** | Quote USD, base crypto, equity, average cost, and drawdown stay finite (`!NaN`, `!Infinity`) and `>= 0` on every tick |
| **`INV-03`** | **Maker/Taker Fee Ledger Parity** | Fees and slippage are strictly non-negative, recorded on every fill under exchange-accurate rates, and exactly `0` when zero fills occur |
| **`INV-04`** | **Tick/Lot & Precision Integrity** | Order sizes stay valid and finite from micro-cap (`$0.00001`–`$0.03`) tokens through `$100,000+` BTC without zero-qty or NaN fills |
| **`INV-05`** | **Budget & Max-Loss Cap Guard** | Zero synthetic cash creation without sells; configured budget, reserve caps, and max-loss halts are enforced strictly |
| **`INV-06`** | **Zero Unrelated Portfolio Bleed** | Total base units sold never exceed the bot's explicit starting crypto plus coins acquired by that bot alone |
| **`INV-07`** | **Strict Closed-Candle / Zero Lookahead** | Perturbing future candles after bar `t` produces bit-identical state up to bar `t` on targeted closed-candle adversarial probes (exact per-engine check counts recorded in `bot-verification-ledger.json`, plus 63/63 causal probes in Quant Torture v2 `B7`) |
| **`INV-08`** | **Restart / Serialization Idempotency** | Mid-run JSON state serialization and reload produces bit-identical ending equity, balances, and fill counts across dedicated serialization probes (exact per-engine check counts recorded in `bot-verification-ledger.json`) |

Strategies that have not yet cleared all 10,000 runs — the 3 queued ledger specs (`volatility-target-allocator`, `support-zone-ladder`, and `keltner-pullback-rider`) — remain `unbuilt-queued` / *Not Built Yet* in the ledger and cannot be deployed. (`vwap-slicer` has cleared its 10,000-run ledger proof and is staged as the 18th verified engine pending UI rollout.)

> **Schema Metadata Note:** In `bot-verification-ledger.json`, `simulatorVersion: "0.11.0"` and per-bot `targetRelease` identify the deterministic harness schema and original catalog milestone when each spec was registered, while `engineVersionHash` and verification timestamps reflect the `v0.14.11` 180,000-run proof carried forward unchanged into `v0.14.13` (publisher-metadata and unpack-hygiene rebuilds with zero engine code changes).

---

## 2. Canonical Exchange Fee Assumptions (Market Lab & Replay)

Every simulated replay deducts canonical exchange-specific default fees (when unauthenticated/offline) plus user-configurable spread (default `0.10%`) and execution slippage (default `0.05%` per fill). When a future Stage 3 account connects a live/read-only exchange key, Forge Hangar pulls the account's actual live fee tier directly from the exchange (for example, Coinbase Advanced's `$0`-volume `0.50% / 0.90%` tier):

| Exchange | Default Offline Maker Fee | Default Offline Taker Fee |
| :--- | :---: | :---: |
| **Kraken** | `0.25%` | `0.40%` |
| **Coinbase Advanced** | `0.60%` *(conservative offline default; live API pulls account tier)* | `1.20%` *(conservative offline default)* |
| **Binance.US** | `0.40%` | `0.60%` |

---

## 3. Fill Realism Modes (Standard vs. Conservative `0.05%` Touch-Through)

Standard candle backtesters often look unrealistically optimistic because they assume every limit order fills on an exact 1-cent wick touch. Forge Hangar includes **Conservative Fill Realism**:

- **Touch-Through Buffer (`0.05%`):**
  - Limit **BUY** at `P` only fills if candle low trades through `P * (1 - 0.0005)`.
  - Limit **SELL** at `P` only fills if candle high trades through `P * (1 + 0.0005)`.
  - Ultra-narrow bars (`< 0.10%` span) degrade safely to a midpoint tick without `NaN` or false fills.
- **Minimal-Variation Intra-Candle Ordering:** Preserves natural minimal-variation OHLC paths (`Bullish: open -> low -> high -> close`; `Bearish: open -> high -> low -> close`) on contracted bounds `[effLow, effHigh]` so Conservative mode strictly suppresses borderline wick touches without injecting synthetic 3-leg zig-zag churn (`16/16` engines verified `consFills <= stdFills` in [`QUANT-TORTURE-REPORT.md`](./QUANT-TORTURE-REPORT.md)).

---

## 4. Synthetic Stress Regimes (Deterministic PRNG — Zero `Math.random()`)

Market Lab includes three deterministic synthetic stress regimes generated via **FNV-1a 32-bit hash + Mulberry32 PRNG** (byte-identical across runs, zero network calls):

- **Bull Rally (`+65%`)** with multi-bar pullbacks
- **Flash Crash (`-45%`)** with dead-cat bounces (specifically designed to expose drawdown and stop-loss risk)
- **Sideways Chop (`±12%`)** to test fee drag vs. range capture

---

## 5. How to Independently Audit the Sample CSVs

All 4 files in [`./sample-audit-csvs/`](./sample-audit-csvs/) were generated directly by Forge Hangar's replay engine (`v0.14.10+` Market Lab summary CSVs showing timeframe-aware `Dynamic RSI DCA` vs. `Scheduled DCA` divergence + `v0.14.8+` complete `49/49` Grid Layer fill log) under **Conservative `0.05%` Fill Realism** (`$10,000` paper budget, `0.10%` spread):

1. [`eth-usd-kraken-bull-rally-conservative.csv`](./sample-audit-csvs/eth-usd-kraken-bull-rally-conservative.csv) — 16 single-pair templates on Kraken (`0.25%/0.40%` fees, `0.05%` slippage), Bull Rally `+65%`
2. [`eth-usd-kraken-flash-crash-minus45-conservative.csv`](./sample-audit-csvs/eth-usd-kraken-flash-crash-minus45-conservative.csv) — 16 single-pair templates on Kraken (`0.05%` slippage), **Flash Crash `-45%`** *(intentionally included so you can see real losing returns down to `-45.90%` alongside fee & slippage drag)*
3. [`btc-usd-coinbase-sideways-chop-conservative.csv`](./sample-audit-csvs/btc-usd-coinbase-sideways-chop-conservative.csv) — 16 single-pair templates on Coinbase (`0.60%/1.20%` fees, `0.05%` slippage), Sideways Chop `±12%`
4. [`grid-layer-fills-btc-coinbase-sideways-chop.csv`](./sample-audit-csvs/grid-layer-fills-btc-coinbase-sideways-chop.csv) — **Complete `49/49` fill-by-fill** Grid Layer audit log (`25` buys / `24` sells, zero truncation, with explicit `base_delta`, `quote_delta`, `fee_usd`, `realized_pnl_delta_usd`, `quote_balance_after`, `base_balance_after`, and `equity_after_usd` columns) run at `0.00%` slippage so every rung's exact cash/coin delta reconciles to `$0.0000000000` in full double precision (`<= $0.000007` across 6-decimal CSV display rounding; `$10,676.480892` ending equity vs. `$10,643.51` in the `0.05%`-slippage summary CSV — the exact `$32.97` slippage delta), ending with a `RECONCILIATION_SUMMARY` row proving:
   - `sum(fee_usd) ≈ $425.638370` (`<= $0.000005` 6-decimal display rounding vs. `fees_paid`) and `sum(realized_pnl_delta_usd) ≈ $589.881684` (`<= $0.000003` vs. `realized_pnl`)
   - `|ending_quote + ending_base * end_price - ending_equity| = $0.0000000000`
   - `|(starting_equity + realized_pnl + unrealized_pnl) - ending_equity| = $0.0000000000`

Run `node scripts/verify-math-csv.mjs` (open-source MIT, zero dependencies) to verify all 4 sample CSVs plus any Paper Mode Trade History / Generic CSV exported from your own Forge Hangar app. *(Scope note: `verify-math-csv.mjs` audits internal arithmetic & balance conservation on exported CSVs — it does not independently attest live exchange fill authenticity or inspect the closed-source binary.)*
