# Pre-Release QA & Verification Summary (`v0.14.14`)

Every Forge Hangar release clears an automated publisher-run engineering gate, deterministic math & security torture batteries, and independent read-only adversarial code reviews before packaging and publishing. *(Note: These are publisher-run automated & cross-model verification gates — an independent third-party human security firm audit is gated for Stage 3 before commercial Live GA.)*

---

## Current Build Gate Results (`v0.14.14` — 2026-12-27)

| Verification Gate | Result | Details |
| :--- | :---: | :--- |
| **TypeScript Typecheck (`tsc --noEmit`)** | **PASS** | `0` errors across full tracked source |
| **ESLint (`npm run lint`)** | **PASS** | `0` errors · `0` warnings |
| **Next.js Production Build (`alpha` + `paper-beta`)** | **PASS** | Clean client/server bundle boundary (`0` Node/SQLite imports in client UI) |
| **Automated Test Suite (`npm test`)** | **PASS** | **`671 / 671` tests passing** across `114` isolated test suites |
| **Production Dependency Audit (`npm audit --omit=dev`)** | **PASS** | **`0` vulnerabilities** |
| **Secrets Scanning (`sonar analyze secrets`)** | **PASS** | **`0` leaked secrets or credentials** |
| **Immutable Math Ledger Parity** | **PASS** | **`18 / 18` built engine 64-bit SHA-256 prefix hashes verified on `v0.14.14`** (`+ 3` queued specs; `17` active + `1` staged = `18` built engines × `10,000` runs = **`180,000` runs**, `0` discrepancies across `INV-01..INV-08`; zero engine changes from `v0.14.11`) |
| **Quant Torture v1 (`B1–B6`)** | **PASS** | **`2,981 / 2,981` runs PASS** (`0` crashes, `0` health issues, `0` invariant violations across all 17 active engines; zero core engine logic changes since `v0.14.8`) |
| **Quant Torture v2 (`B7–B10`)** | **PASS** | **`100%` PASS** — look-ahead truncation (`0` diffs), `2,200` `fast-check` fuzz paths + `88/88` poison-quote probes, textbook indicator/FIFO/avg-cost differential oracles (`<= 2.84e-14`), and `40,002`-fill `10^18` `BigInt` shadow ledger (`<= $3.26e-9` drift) |
| **Security Torture Suite (`S1–S7`)** | **PASS** | **`764 / 764` probes PASS** on `v0.14.8` baseline + `v0.14.11`–`v0.14.14` IPC/auth/fail-closed header & unpack-hygiene verification + Doyensec Electronegativity (`0` Critical/High/Certain) |
| **Electron Binary Fuses (`@electron/fuses read`)** | **PASS** | **`5 / 5` hardened fuses locked** on packaged `ForgeHangar.exe` (`0` `.ps1`/`.bat`/`.cmd`/`.map`/`.nft.json` in `resources/`, `app-update.yml` strictly `/paper-beta/` + `forgehangar-updater`, `0` `/alpha/` in `standalone/package.json`) |
| **Real-Binary Isolated Boot Verification** | **PASS** | Packaged `paper-beta` binary refuses `--inspect` & `--remote-debugging-port` (`exit code 1`), boots cleanly on `127.0.0.1`, blocks `POST /api/live` (`HTTP 403`), writes `0` telemetry bytes, and creates clean `forgehangar.db` + `forgehangar.env.example` |
| **Pre-Release Adversarial QA Streak** | **21 / 21 GO** | 21 consecutive pre-release audits cleared with **`0` open `P0`, `P1`** findings on `v0.14.14` |
| **Public VirusTotal FILE Scan (`v0.14.14` Paper-Beta)** | **VERIFIED (`0 Detections`)** | Live VirusTotal FILE scan (`0 Detections`) on unsigned NSIS package; exact SHA-256 & MD5 staged for R2 & GitHub Release `v0.14.14` |

---

## Real Pre-Launch Bugs Caught & Converted Into Permanent CI Tests (`v0.14.8`)

Don't take any automated or cross-model audit on faith — the proof is what it catches and locks down permanently before release. Across our pre-launch multi-model adversarial reviews (independent read-only audits across separate frontier AI labs plus our automated torture suites), every real defect caught before Monday launch was patched and converted into permanent CI regression tests:

1. **Poison-Quote Staged Liquidation & Zero-Price Division (`QT2-B8-01`, `QT2-B8-02`):** Caught `NaN` / `0` / negative / crossed `bid > ask` quote edge cases; patched fail-closed across all 17 engines + `liquidation.ts` with `88/88` permanent CI probes.
2. **Backtest Candle Expansion Timestamp Look-Ahead (`QT2-B7-01`):** Replaced forward-looking `sorted[i + 1]?.time` with strictly backward-looking `stepSec` so appending future bars never shifts historical timestamps.
3. **Win32 NSIS `/D=` Space-Path Quoting (`P0-U1`) & Pre-Spawn Updater Marker (`buildId`):** Switched silent NSIS handoff to `windowsVerbatimArguments: true` with unquoted `/D=`, re-verified SHA-512 immediately before spawn, and replaced pre-spawn `status: "succeeded"` with a `"pending"` marker bound to both `toVersion` and `toBuildId`.
4. **Live Grid Partial-Fill Sell Cancel Refund (`grid-engine.ts`):** Switched all open sell cancel/unlock/restore paths from full `order.quantity` to `remainingGridOrderQty(order)` so partial fills never refund phantom base coins.
5. **Coin-Funded Start Edge Cases:** Switched live sell tick rounding to `"ceil"` above `avgCost / (1 - makerFee)`, seeded `createDcaSession` from starting crypto funding, added `2%` balance-completeness checks to Coinbase/Binance.US auto avg-cost, and anchored underwater coin bags across all coin-start engines (`gridInheritedBaseRemaining` + immutable `benchmarkStartPrice`) so already-underwater bags never false-liquidate on Tick 1 or Tick 2.
6. **Diagnostic Bundle Privacy Scrubber (`desktop/diagnostic-bundle.cjs`):** Replaced regex backtracking with an `O(N)` linear key-value secret parser (`0.8–6.0 ms` on 60 KB adversarial payloads), added Unicode/space username scrubbing, JSON-escaped secret scrubbing, and `BalanceEx` / quoted balance redaction.
7. **Armory HUD Funded Capital, Dynamic RSI DCA & Brand Hygiene (`v0.14.10`–`v0.14.11`):** Caught & fixed unspent trailing-down reserve inflation in Bot Armory `Virtual Deployed` / `vs. HODL` (`$0.000000` drift even on profit-reinvesting crash paths), fixed Market Lab `Dynamic RSI DCA` timeframe scaling so buys execute past `RSI(14)` warmup, wired native Electron clipboard IPC + main-process NTD update counter + non-blocking native NSIS `Banner::show` progress feedback, and completed full on-disk filename hygiene (`forgehangar.db`, `forgehangar.env`, `forgehangar-*.csv`, `blueprint.forgebot.json`, `forgehangar-updater`).
8. **Real-World Telemetry & Soak Benchmark:** Verified **442 / 442 (`100.0%`) accounting-clean** pre-release soak telemetry packets across prior `v0.13–v0.14.7` engine hashes (**1,846.7 bot-hours**, `0` `NaN`/`Infinity`, `0` negative balances, `0` drift; archived cleanly in `v1/community-stats.json` as `v0.14.11` opens a fresh engine-hash epoch), plus a **48.5-hour / 41,404-fill / 122-bot** continuous soak on an 8 GB RAM Windows 11 laptop (`Intel Core i5-1235U`).
