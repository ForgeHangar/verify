# Forge Hangar `v0.14.8`–`v0.14.13` — Publisher-Run Quant Torture v2 Report (`B7–B10` + `B1–B6` Regression)

> **Baseline Suite Run:** `v0.14.8` (`d09cc25`) · **Current `v0.14.13` Carry-Forward:** `0` core engine math changes; full `180,000`-run simulator ledger freshly re-executed on `v0.14.11` and verified identical on `v0.14.13` (`0` discrepancies, `18/18` built engine hashes PASS + `3` queued specs)  
> **Scope:** All **17 active spot engines** + staged `vwap-slicer` (`18` built engines total)  
> **10k Ledger Verification:** **`18 / 18` built engine hashes matched** (`+ 3` queued specs; `18` built engines × `10,000` runs = **`180,000` runs**, **`0` math discrepancies**, **`0` hash mismatches**)  
> **Disclosure:** All simulation, fuzzing, oracle, and shadow-ledger results are **Simulated / Hypothetical engineering tests** — **not financial advice** and **not a guarantee of live trading returns**.

---

## Executive Verdict: **100% PASS (`B1–B10` + `180,000` Ledger Runs · `0` Open Math Defects)**

| Battery | Objective & Methodology | Coverage Executed | Result | Key Verified Metrics |
| :--- | :--- | :--- | :---: | :--- |
| **`B1–B6`** | Quant Torture v1 Full Regression (Jitter, Walk-Forward OOS, Fee Death Points, 1,700-Path Block-Bootstrap Monte Carlo, Paper-Twin Drift, 8 Exchange Chaos Fixtures) | **2,981 deterministic runs** across all 17 active engines | **PASS (`2,981 / 2,981`)** | `0` crashes, `0` health issues, `0` invariant violations (`B4` `1,700/1,700` clean) |
| **`B7`** | Truncation / Look-Ahead Invariance (`[0..T]` vs `[0..T+50]` bit-identical causality check) | `92` indicator checks · `63` pure engine checks · `63` `expandCandlesToTicks` production backtest driver checks | **PASS (`100%`)** | **`0` timestamp or fill look-ahead diffs** (`pruneHistory` rejects `time > now`; backward-looking `stepSec`) |
| **`B8`** | `fast-check` Auto-Shrinking Property-Based Fuzzing + Adversarial Poison-Quote Matrix | **`2,200` adversarial paths** (`22,725` ticks, `15,489` fills across 22 engine variants) + **`88` poison-quote probes** (`0`, `-50`, `NaN`, crossed `bid > ask`) | **PASS (`100%`)** | **`2,200 / 2,200` fuzz paths PASS** + **`88 / 88` poison-quote probes PASS** (`0` `NaN`/`Infinity` corruptions) |
| **`B9`** | Zero-Shared-Code Textbook Reference Differential Oracles | `SMA`, `EMA`, Wilder `RSI`/`ATR`/`ADX`, `Bollinger Bands`, `Donchian`, `Supertrend`, `Rolling VWAP` across 11 datasets (`643–786` bars each) + independent Avg-Cost & FIFO P&L conservation oracles | **PASS (`100%`)** | **`0` bugs `> 1e-6`** (max indicator diff `2.84e-14`; max Avg-Cost & FIFO conservation diff `9.09e-13`) |
| **`B10`** | Exact `10^18`-Scaled `BigInt` Shadow Ledger vs. `float64` Drift Audit | **`40,002` consecutive micro-fills** across `$0.000008` meme coin, 8-decimal `$100k` BTC, mixed-scale Basket, and DCA/Shannon | **PASS (`4 / 4`)** | Worst cumulative drift across 40,002 fills: cash `$6.98e-10`, coin value `$1.21e-9`, fee `$2.39e-10`, realized P&L `$3.26e-9` (**`>30,000×`** tighter than `$0.0001` tolerance) |

---

## Independent Verification on Your Own Exports

You do **not** need to take our word for any run above:
1. Run our zero-dependency MIT verifier against all published sample Audit CSVs and the 180,000-run ledger:
   ```bash
   node scripts/verify-math-csv.mjs
   ```
2. Or export any Paper Mode bot's Trade History / Generic CSV from your own local Forge Hangar installation and run:
   ```bash
   node scripts/verify-math-csv.mjs path/to/your-exported-fills.csv
   ```
