# Forge Hangar — Public Release Changelog

All releases pass `typecheck`, `lint`, `next build`, isolated `npm test`, `npm audit --omit=dev` (`0` prod vulnerabilities), secrets scanning (`0` secrets), `18/18` built engine ledger hash parity (`+ 3` queued specs), and pre-release adversarial QA review.

---

## `v0.14.14` — 2026-12-27
### Build-Path Scrubbing & Client Storage Key Hygiene (Public Open Paper Beta Launch Build)
- **Build-Machine Path Scrubbing:** Rewrote Next.js standalone build-host absolute paths inside `resources/standalone/server.js` and `.next/required-server-files.json` dynamically to runtime `__dirname` so zero build-machine paths survive inside the packaged installer.
- **Client Storage Key Hygiene:** Removed retired legacy client `localStorage` fallback key names from browser bundles (all workspace drafts and view preferences use strictly `forgehangar.*` keys).
- **Verification:** `671/671` isolated tests (`114` suites) · `18/18` built ledger engine hashes unchanged (`17` active + `1` staged = `180,000` verified runs, `0` discrepancies; `+ 3` queued specs) · `5/5` Electron fuses PASS · `0` `.ps1`/`.map`/`.nft.json` files · `app-update.yml` strictly `/paper-beta/` + `forgehangar-updater` · VirusTotal `0 Detections` (live FILE scan) · SHA-256 `3128AA8E8D1C9D4E921CA93D31C210FB5530C141A21A2166ABE614FAB7D98BB8` (`130,946,784` bytes, staged for dual-host release across Cloudflare R2 and GitHub Release `v0.14.14`).

---

## `v0.14.13` — 2026-12-27 *(Pre-Launch Milestone)*
### Pre-Launch Unpack Hygiene, Ledger Copy Parity & Good Boy Box Snapshot Clarity
- **Clean Packaged Unpack Hygiene:** Stripped leftover root `electron-builder` `/alpha/` publish metadata from `resources/standalone/package.json`, stripped all `29` Next.js `.nft.json` trace manifests alongside `29` `.map` source maps, and removed legacy internal/Alpha strings from runtime responses and `app.asar`.
- **In-App Copy & Ledger Parity:** Aligned in-app `desktop/release-notes.json` to exact `18/18` built (`17` active + `1` staged, plus `3` queued) ledger counts, clarified Good Boy Box hover tooltips and `Ctrl+K` subtitle as a non-disruptive 1-click live snapshot (`summary.csv`, `fills.csv`, and zero-key `blueprint.forgebot.json` saved as-is without stopping your bot), and updated Windows Network Transparency verification guidance to GlassWire or Wireshark *(superseded before public launch by `v0.14.14`)*.

---

## `v0.14.12` — 2026-12-27 *(Pre-Launch Milestone)*
### Publisher Metadata Hygiene
- **Clean Publisher Metadata:** Updated Windows executable `CompanyName` / package `author` metadata cleanly to `Forge Hangar` with zero changes to strategy engines, accounting math, or UI behavior *(superseded before public launch by `v0.14.13`)*.

---

## `v0.14.11` — 2026-12-27 *(Pre-Launch Milestone)*
### Complete Generated-Filename & Packaging Hygiene + 180k Ledger Re-Proof
- **Zero Legacy Generated Filenames & Clean Packaging:** Renamed the local SQLite database to `forgehangar.db` (with zero-loss atomic SHA-256 WAL-safe migration for existing installations), local env config to `forgehangar.env`, CSV archive/export prefixes to `forgehangar-*.csv`, saved strategy blueprints to `blueprint.forgebot.json`, package/updater cache metadata to `forgehangar` / `forgehangar-updater`, IPC/session tokens to `forge:*` / `FORGE_*` / `forgehangar_auth`, and cleaned the 3 remaining validation error strings — plus automatic boot cleanup of retired pre-`0.14.8` updater scripts and deletion of retired `desktop/pre-update-client.ps1`. *(Note: internal backwards-compatibility migration/import shims for older pre-rebrand Alpha installations and legacy blueprint files intentionally remain in internal code.)*
- **180,000-Run Ledger Freshly Re-Verified:** Re-proved all 18 built engines × 10,000 runs (`0` discrepancies, `18/18` built ledger hashes PASS + `3` queued specs) after updating validation message branding.
- **Verification:** `671/671` isolated tests (`114` suites) · `5/5` Electron fuses PASS · `0` `.ps1`/`.map` files · superseded before public launch by `v0.14.12`.

---

## `v0.14.10` — 2026-12-26
### Bot Armory Funded-Capital Parity, Timeframe-Aware Dynamic RSI DCA, NTD Clipboard & Native NSIS Banner
- **Bot Armory Funded Capital & `vs. HODL` Parity:** Fixed grid `Virtual Deployed` / `vs. HODL` denominators (`resolveGridFundedInvestmentUsd` in `tracker.ts`) so unspent standby Trailing-Down reserves and reinvested realized profits never inflate deployed capital (`$0.000000` HUD drift).
- **Timeframe-Aware Market Lab Dynamic RSI DCA:** Scaled Market Lab DCA intervals to the replay timeframe (`<= 43,200` min cap) so `Dynamic RSI DCA` executes past the `RSI(14)` warmup window and genuinely adapts buy sizing vs. fixed `Scheduled DCA` (sample Audit CSVs refreshed to show live RSI divergence).
- **Network Transparency Drawer Native Clipboard & Live Update Counter:** Routed `Copy Proof` through bounded native Electron clipboard IPC (`64 KB` max) and wired Electron main-process `releases.forgehangar.com` update checks directly into the live NTD session counter.
- **Native C++ NSIS Update Progress Banner:** Added non-blocking native NSIS `Banner::show` status feedback (`Banner.dll`) during Zero-PowerShell silent self-updates (`0` PowerShell/`.bat`/`.vbs` scripts).
- **Verification:** `667/667` isolated tests (`113` suites) · `0` core engine or ledger modifications · `5/5` Electron fuses PASS *(pre-launch milestone)*.

---

## `v0.14.9` — 2026-12-26
### Live Chart Rim Glow, High-Contrast Pair Picker & Paper-Beta Feed Hygiene (Open Paper Beta Release)
- **Live Chart Visual Definition & High-Contrast Pair Picker:** Added low-CPU theme-matched outer rim glow (`--hud-glow-rgb`) around the Live Chart frame across all 4 built-in HUD themes plus a brighter, high-contrast `PAIR` combobox trigger (`#live-chart-pair-trigger`) so pair switching stands out immediately even with 0 active bots.
- **Paper-Beta Packaging Feed Hygiene:** Materialized a standalone Paper Beta `electron-builder` config (`extends: null`) so packaged `resources/app-update.yml` points strictly to `https://releases.forgehangar.com/paper-beta/` with zero leftover `/alpha/` feed references.
- **Verification:** `661/661` isolated tests (`109` suites) · `0` engine or ledger modifications (`18/18` built 64-bit ledger hashes untouched across `180,000` verified runs + `3` queued specs) · `5/5` Electron fuses PASS · `0` `.ps1`/`.map` files *(pre-launch milestone)*.

---

## `v0.14.8` — 2026-12-26
### Zero-PowerShell Boot-Gate Updater, Coin-Funded Precision & Pre-Launch Hardening (Open Paper Beta Release)
- **Zero-PowerShell Native Boot-Gate Updater:** Checks `releases.forgehangar.com` in a native Electron splash (`default-src 'none'` CSP) before booting the desk, re-verifies SHA-512 immediately before launching the verified NSIS installer directly (`0` PowerShell scripts or `.ps1` wrappers shipped), enforces a `"pending"` update marker bound to both `toVersion` and `toBuildId`, and preserves optional **Auto-Check / Auto-Update OFF** toggles so users can pin their exact binary.
- **Coin-Funded Start & Portfolio Split Precision:** Auto-pulls exchange trade-history average cost (omitting auto-cost when external deposits or partial history cause `>2%` mismatch so users enter manually), splits `Available` vs. `On Hold` balances, ceils live break-even sell ticks above `avgCost / (1 - makerFee)`, anchors already-underwater coin bags against Tick-1/Tick-2 Max-Loss liquidation across all coin-start engines, and wires coin-funded starts into DCA & Dynamic DCA.
- **Execution, Backtest & Large-Fleet Resilience:** Fixed live partial-fill sell cancel refunds (`remainingGridOrderQty`), enforced closed-candle indicator filtering, defaulted Market Lab to Conservative `0.05%` touch-through with exact slippage P&L conservation, added fail-closed poison-quote guards (`NaN`/`0`/negative/crossed `bid > ask`) across all 17 strategies, staggered multi-wave bot startup & wake-from-sleep reconciliation with `Retry-After` handling, added persistent DB error banners, and defaulted Paper Beta Tax CSV export to Generic/Paper.
- **Privacy & Trust Diagnostics:** Added 1-click locally scrubbed Diagnostic Bundle export (`O(N)` linear privacy scrubber), local-only Electron Crashpad (`uploadToServer: false`, `0` uploads), updated Network Transparency Drawer parity, and published open-source MIT CSV verifier [`scripts/verify-math-csv.mjs`](../scripts/verify-math-csv.mjs).
- **Verification:** `657/657` isolated tests (`107` suites) · `180,000` fresh simulator runs (`18` engines × `10,000`, `0` discrepancies) · `2,981/2,981` Quant Torture v1 (`B1–B6`) · `100%` Quant Torture v2 (`B7–B10`: `2,200` fuzz paths, `88/88` poison probes, `40,002` BigInt shadow fills) · `764/764` Security Torture (`S1–S7`) · Doyensec Electronegativity `0` Critical/High/Certain · `5/5` Electron fuses PASS *(pre-launch milestone)*.

---

## `v0.14.7` — 2026-12-26
### Institutional Quant Torture Audit (`2,981/2,981` PASS), Grid Max-Loss Hardening & Conservative Fill Fix
- **Grid Percent Max-Loss & HUD Parity Hardening (`resolveGridMaxLossInvestmentUsd`):** Fixed percent-based Max-Loss liquidation across Re-entry Grids, 100% crypto-funded grids, Split-funded grids, trailing-down budgets (zero double-counting), and custom paper wallets — unified identically between the Grid Engine and Active Bot HUD, and re-proved across **50,000 grid simulator runs (`10,000 × 5` grid bots, `0` discrepancies across `INV-01..INV-08`)**.
- **Conservative `0.05%` Fill Realism Minimal-Variation Ordering:** Preserved minimal-variation OHLC path ordering (`bullish: O→L→H→C`, `bearish: O→H→L→C`) alongside the `0.05%` touch-through wick contraction so Conservative mode strictly suppresses borderline wick fills without manufacturing phantom intra-candle churn (`16/16` strategies verified `consFills <= stdFills`).
- **2,981-Run 6-Battery Quant Torture Verification:** All 17 active engines passed Parameter Sensitivity (`±5/10/20%`), Walk-Forward OOS, 6-tier Fee Death Point sweeps, 1,700 Block-Bootstrap Monte Carlo paths, Paper-Twin raw tick drift audits, and 8 Exchange Chaos fixtures (`2,981/2,981 PASS`, `0` defects).
- **Verification:** `613/613` tests passing (`97` suites) · `5/5` Electron fuses PASS *(pre-launch milestone)*.

---

## `v0.14.6` — 2026-12-25
### 24/7 Local Uptime Preferences (Prevent Sleep & Minimized Boot)
- **Opt-In Local Uptime Toggles (OFF by default)** in Terminal Settings:
  - **Prevent PC Sleep While Bots Are Active:** Uses Electron `powerSaveBlocker("prevent-app-suspension")` to keep CPU & network active while letting your monitor sleep; auto-releases immediately when active bot count hits `0`, toggle turns OFF, or app exits.
  - **Start Minimized to Tray on Windows Boot:** Opt-in `--started-minimized` automatic tray startup after Windows restarts (`app.isPackaged`-guarded).
- **Verification:** `608/608` tests passing (`96` suites) · `5/5` Electron fuses PASS *(pre-launch milestone)*.

---

## `v0.14.5` — 2026-12-25
### Windows 11 Headless Updater Launch & Detached Relaunch Polish
- **Headless Updater Launch (`conhost.exe --headless`):** Eliminated the blank PowerShell/Windows Terminal tab during Windows 11 auto-updates.
- **ConPTY-Detached Post-Update Relaunch (`UseShellExecute = $true`):** Relaunched `ForgeHangar.exe` completely detached from the updater console handle so closing the updater never terminates the desktop app.
- **Verification:** `604/604` tests passing (`95` suites) + PowerShell AST & live Win32 ConPTY survival probes.

---

## `v0.14.4` — 2026-12-25
### Multi-Exchange Market Lab, Conservative Fill Realism, Stress Regimes & Live Chart Bot Picker
- **Multi-Exchange Market Lab:** Keyless 24h market scanning, 16-strategy replay, and 1-click Paper Test Fleet deployment across **Kraken (Purple)**, **Coinbase Advanced (Blue)**, and **Binance.US (Yellow)** with canonical per-exchange fees and clean HTTP `451` geo-restriction handling.
- **Conservative Fill Realism (`0.05%` Touch-Through):** Optional Conservative replay mode requiring price to cross limit levels by `0.05%` with worst-case intra-candle ordering.
- **Multi-Regime Synthetic Stress Replay:** Deterministic **Bull Rally (`+65%`)**, **Flash Crash (`-45%`)**, and **Sideways Chop (`±12%`)** stress tests anchored to any coin's price with clear `SIMULATED / HYPOTHETICAL ONLY` badges.
- **Live Chart Individual Bot Overlay Picker:** Toggle individual `[PAPER]` / `[LIVE]` bots (`All`, `None`, or checkboxes), with automatic single-bot focus when jumping from Bot Armory via *"View Live Chart"*.
- **Verification:** `601/601` tests passing (`94` suites).

---

## `v0.14.3` — 2026-12-25
### Async Windows DPAPI Vault, Silent Update Relaunch & Chart Hardening
- Migrated the local Windows DPAPI credential vault bridge to Electron 45 async `safeStorage` APIs with backward compatibility.
- Hardened Live Chart favorite overrides strictly against per-exchange allowlists with a 64-pair FIFO cap.
- **Verification:** `591/591` tests passing.

---

## `v0.14.2` — 2026-12-25
### Live Chart Searchable Favorites, 1-Click Armory Jump & Smart Default Exchange
- Added searchable keyboard-navigable pair combobox with pinned favorites per exchange.
- Added 1-click **"View Live Chart"** shortcut on Bot Armory cards & detail headers.
- Added Default Chart Exchange preference (`Auto`, `Kraken`, `Coinbase`, `Binance.US`).
- **Verification:** `583/583` tests passing.

---

## `v0.14.1` — 2026-12-24
### Dedicated Local Live Chart Tab, 4h Candles & Performance HUD Default
- Added dedicated 100% local **Live Chart** tab powered by TradingView `lightweight-charts` (zero external chart CDNs, zero API keys required) with `1m`, `5m`, `15m`, `1h`, `4h`, and `1d` candles.
- Set fresh-install HUD background default to calm Performance mode (`obsidian-perf`).
- **Verification:** `575/575` tests passing.

---

## `v0.14.0` — 2026-12-24
### Binary Hardening, Paper-Beta Channel Lock & Zero-Bypass EULA Gate
- Enabled all `5/5` `@electron/fuses` locks, migrated embedded server to `utilityProcess.fork`, stripped source maps, and disabled DevTools in packaged builds.
- Built the build-time channel-locked **Paper-Beta** distribution channel (`FORGE_BUILD_CHANNEL=paper-beta`, HTTP `403` fail-closed on live routes; physical compile-time stripping queued for Stage 2; 60-day beta build expiry).
- Added zero-bypass 4-clause Paper-Beta EULA click-through gate before mounting the terminal.
- **Verification:** `571/571` tests passing.

---

## `v0.13.6` — 2026-12-24
### Armory Live/Paper Portfolio Split, Exchange Brand Accents & R&D Previews
- Side-by-side `LIVE · REAL FUNDS` vs. `PAPER · SIMULATED` portfolio summary cards in Bot Armory so simulated USD is never mixed with real funds.
- Unified exchange accent colors (Kraken Purple, Coinbase Blue, Binance.US Yellow) and read-only Argus R&D Spot Pipeline previews (`0 / 10,000 SIM RUNS`).
- **Verification:** `562/562` tests passing.
