# Forge Hangar `v0.14.8`–`v0.14.14` — 6-Battery Publisher-Run Quant Torture Audit (`B1–B6`)

> **Baseline Suite Run:** `v0.14.8` (`d09cc25`; originally introduced & first passed on `v0.14.7` @ `b8df945`) · **Current `v0.14.14` Carry-Forward:** `0` core engine logic changes since `v0.14.8`; full `180,000`-run ledger freshly re-verified on `v0.14.11` and verified identical on `v0.14.14` (`0` discrepancies, `18/18` built engine hashes PASS + `3` queued specs) + `671/671` isolated tests PASS  
> **Engine Scope:** All **17 active spot engines** (16 single-pair presets + Multi-Asset `index-basket`)  
> **Total Adversarial Runs Executed:** **2,981** deterministic runs (zero `Math.random()`, Mulberry32 PRNG, zero live network calls, real historical Kraken OHLC windows + adversarial chaos fixtures)  
> **Automated Test Suite & Math Ledger:** `671 / 671` unit/integration tests PASS (`114` suites on `v0.14.14`; `657 / 657` across `107` suites at `v0.14.8` baseline) · `18 / 18` built engine ledger hashes intact (`+ 3` queued specs; `17` active + `1` staged = `18` built engines × `10,000` runs = **`180,000` baseline proof runs** with `0` discrepancies across `INV-01..INV-08`; note `INV-07` ran `421` truncation checks and `INV-08` ran `508` restart checks per bot as documented in `METHODOLOGY.md`)  
> **Disclosure:** All backtest, walk-forward, chaos, and Monte Carlo figures are **Simulated / Hypothetical engineering diagnostics** — **not financial advice** and **not a guarantee of live performance**.

---

## Executive Verdict: **2,981 / 2,981 PASS — 0 Open Defects**

| Battery | Test Objective | Runs | Exceptions | Health Issues | Invariant Violations | Verdict |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Battery 1** | Parameter Sensitivity ("Cliff vs. Plateau") Jitter (`±5%`, `±10%`, `±20%`) | 511 | 0 | 0 | 0 | **PASS** |
| **Battery 2** | Walk-Forward Out-of-Sample Rolling Windows (`INV-07` zero lookahead) | 196 | 0 | 0 | 0 | **PASS** |
| **Battery 3** | Friction & "Fee Death Point" Stress Sweep (6 exchange friction tiers) | 294 | 0 | 0 | 0 | **PASS** |
| **Battery 4** | Stationary Block-Bootstrap Monte Carlo (`1,700` volatility-clustered paths) | 1,700 | 0 | 0 | 0 | **PASS** |
| **Battery 5** | Paper Twin Drift Audit (Raw 16-tick/bar vs. `standard` & `conservative` OHLC) | 144 | 0 | 0 | 0 | **PASS** |
| **Battery 6** | Real-World Exchange Chaos & Microstructure Suite (`17` engines × `8` fixtures) | 136 | 0 | 0 | 0 | **PASS** |
| **TOTAL** | **All 6 Institutional Torture Batteries** | **2,981** | **0** | **0** | **0** | **PASS (100%)** |

---

## Why We Ran This Before Launch: 2 Real P1 Bugs Caught & Fixed in `v0.14.7`

Running this torture battery on `v0.14.6` before Monday's Open Paper Beta caught **2 real P1 defects** that standard happy-path testing missed — both were fixed, re-verified across `50,000` grid simulator runs (`0` discrepancies), audited by cross-model AI QA (`0` open P0/P1/P2), and re-tested to **2,981 / 2,981 PASS**:

1. **Grid Percent Max-Loss Guard Hardening (`resolveGridMaxLossInvestmentUsd`):**
   - *Caught in B4 & B6 (`v0.14.6`):* Re-entry Grids and 100% crypto-funded grids had `investmentSizeUsd === 0`, causing percent-based Max-Loss liquidation to silently skip triggering during `-45%` crashes and `-18%` blackout gaps. Secondary QA also caught trailing-down double-counting and custom excess paper-wallet distortion.
   - *Fixed in `v0.14.7`:* Unified committed-capital resolution shared between the Grid Engine and Active Bot HUD across USD, Crypto, Re-entry, Split, Trailing-Down, and custom paper wallet modes; re-proved across all 5 grid bots (`50,000` runs, `0` discrepancies). `reentry` now halts cleanly on `-18%` blackout gaps (`-20.88%` worst chaos return vs. unguarded `-45%` collapse).
2. **Conservative `0.05%` Fill Realism Optimism Inversion (`expandCandlesToTicks`):**
   - *Caught in B5 (`v0.14.6`):* Inverting the intra-candle tick path against open-to-close direction created synthetic 3-leg zig-zags (`2.5×–3×` intra-bar variation), causing `"conservative"` mode to trigger *more* fills than `"standard"` mode.
   - *Fixed in `v0.14.7`:* Preserved minimal-variation OHLC path ordering (`bullish: O→L→H→C`, `bearish: O→H→L→C`) alongside the `0.05%` touch-through wick contraction so `"conservative"` mode strictly suppresses borderline wick fills (`16/16` strategies verified `consFills <= stdFills`, `0` optimism inversions).

---

## Honest Quantitative Highlights (Wins *and* Losing Tail Risks)

Full machine-readable results across all 92 engine/battery rows live in [`quant-torture-summary.csv`](./quant-torture-summary.csv).  
*(Baseline note: `quant-torture-summary.csv` preserves the `v0.14.7`/`v0.14.8` `B1–B6` baseline run prior to `v0.14.10`'s timeframe-aware Market Lab `Dynamic RSI DCA` interval scaling — current `v0.14.10+` `Dynamic RSI DCA` vs. `Scheduled DCA` divergence is reflected in [`sample-audit-csvs/`](./sample-audit-csvs/). Also note that `mean-reversion` executed `0` fills across all 6 friction tiers on the 160-bar `B3` chop window, so its `0.00%` `B3` result reflects zero triggered entries rather than profitable friction survival.)*

### 1. Parameter Sensitivity (`B1` — 511 Runs, `0` Failures)
- **Plateau (`<= 0.5%` max swing per 5% param step):** `volatility-grid`, `trend-breakout`, `dca`, `dynamic-dca`, `index-basket`, `accumulation`, `infinity-grid`, `rebalance`
- **Moderate (`0.5%–1.5%`):** `reentry`, `smart-trade`, `layer`, `trailing-tp`, `twap`
- **Sensitive (`> 1.5%` discrete threshold triggers):** `safety-dca`, `swing`, `mean-reversion`, `trailing-buy`

### 2. Friction & "Fee Death Point" on Sideways Chop `±12%` (`B3` — 294 Runs, `INV-03` 100% PASS)
- **Survives All 6 Friction Tiers (up to `1.00%/1.50%` fee + `0.50%` spread + `0.50%` slippage):** `layer` (`+8.96%` Kraken → `+1.11%` Panic), `volatility-grid` (`+9.03%` → `+0.97%`), `reentry` (`+4.39%` → `+3.01%`), `trailing-tp` (`+14.21%` → `+3.75%`), `smart-trade` (`+0.64%` → `+0.35%`)
- **Fee Death Points Exposed Honestly:**
  - `infinity-grid` (high fill frequency): turns negative at **Coinbase (`0.60%/1.20%`)**
  - `accumulation`: turns negative at **High Friction (`0.80%/1.20%`)**
  - `safety-dca`: turns negative at **Panic Friction (`1.00%/1.50%`)**
  - Trend/dip-chasing & accumulation-only templates (`swing`, `trailing-buy`, `trend-breakout`, `dca`, `twap`, `index-basket`) are **negative even at Tier 1 (`0.10%/0.20%`)** on pure sideways chop — matching their Watch-Out regime cards!

### 3. Stationary Block-Bootstrap Monte Carlo Tail Risk (`B4` — 1,700 Clustered Paths; Uncapped / Staged-Exit Stress)
> *Note:* `B4` intentionally stress-tests peak-to-trough tail drawdowns across 100 clustered crash paths per strategy (including templates configured without tight hard stops and multi-slice staged exits that absorb gap-down moves while unwinding) so worst-case tail exposure is visible rather than hidden.
- **Tightest `p95` Max Drawdown:** `smart-trade` (`7.22%`), `trend-breakout` (`14.43%`), `mean-reversion` (`21.14%`), `safety-dca` (`24.22%`), `trailing-tp` (`27.52%`), `index-basket` (`28.51%`), `reentry` (`29.18%`), `rebalance` (`30.01%`)
- **Highest Tail Drawdown Exposure (Always Size Conservatively):** `infinity-grid` (`37.50%`), `accumulation` (`38.91%`), `dca`/`dynamic-dca` (`41.59%`), `layer` (`42.00%`), `volatility-grid` (`46.08%`), `twap` (`53.03%`), `swing` (`54.65%`), `trailing-buy` (`58.95%`)

### 4. Real-World Exchange Chaos & Microstructure Resilience (`B6` — 136 Runs, `17/17` PASS on Every Fixture)
| Chaos Fixture | Engines Passed | Exceptions / Drift | Worst Strategy Return | Worst Max DD |
| :--- | :---: | :---: | :---: | :---: |
| `C1` — 30-Min Feed Blackout + `-18%` Gap-Down Reconnect | **17 / 17** | `0` | `-20.88%` | `21.41%` |
| `C2` — Single-Candle `-30%` Fat-Finger Flash Wick & Rebound | **17 / 17** | `0` | `-10.93%` | `31.41%` |
| `C3` — Single-Candle `+40%` Short-Squeeze Spike & Retrace | **17 / 17** | `0` | `-4.23%` | `30.41%` |
| `C4` — Micro-Cap `$0.000012` Price + `$25` Budget (Dust Precision) | **17 / 17** | `0` | `-0.06%` | `14.42%` |
| `C5` — Mega-Cap `$250,000` Price + `$250,000` Budget | **17 / 17** | `0` | `-2.12%` | `7.03%` |
| `C6` — Extreme `3.5%` Wide Spread + `0.75%` Slippage | **17 / 17** | `0` | `-6.23%` | `13.14%` |
| `C7` — 40-Bar Zero-Volume Flatline (`O=H=L=C`) | **17 / 17** | `0` | `-0.42%` | `0.42%` |
| `C8` — 60-Bar Rapid `±8%` Sawtooth Whipsaw | **17 / 17** | `0` | `-50.91%` | `50.91%` |
