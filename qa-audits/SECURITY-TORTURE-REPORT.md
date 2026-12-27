# Forge Hangar `v0.14.8`–`v0.14.14` — 7-Battery Adversarial Security & Stability Verification (`S1–S7`)

> **Baseline Suite Run:** `v0.14.8` (`main` @ `d09cc25`) · **Carried Forward & Re-Verified on `v0.14.14`** (`671/671` isolated tests, `28/28` `forge:*` IPC trust checks, fail-closed `x-forge-desktop-token`/`forgehangar_auth`, `5/5` fuses, `0` `.ps1`/`.map`/`.nft.json`, isolated `HTTP 403` real-binary boot)  
> **Total Automated Adversarial Probes:** **764 / 764 PASS** (`0` failures)  
> **Static Electron SAST (`@doyensec/electronegativity`):** **`0` Critical · `0` High · `0` Certain**  
> **Unit & Integration Regression Suite:** **`671 / 671` PASS** (`114` suites on `v0.14.14`; `657 / 657` across `107` suites at `v0.14.8` baseline) · **`0`** prod `npm audit` vulnerabilities · **`0`** leaked secrets (`sonar analyze secrets`)  
> **Notice:** These are automated pre-launch engineering & security verification results — **not** an independent third-party human security firm audit (planned for Stage 3 before commercial Live GA).

---

## Executed `S1–S7` Pass / Fail Matrix (`v0.14.8`)

| Battery | Attack Surface Audited | Probes Run | Passed | Failed | Verdict |
| :--- | :--- | ---: | ---: | ---: | :---: |
| **S1** | Localhost (`127.0.0.1`) Auth Token (`timingSafeEqual`), CSRF & DNS-Rebinding Guard | 389 | 389 | 0 | **PASS** |
| **S2** | Malicious `.forgebot.json`, Blueprint, Prototype Pollution, DOS Filenames & API Fuzzing (All 17 Strategies) | 245 | 245 | 0 | **PASS** |
| **S3** | CSV / Spreadsheet Formula Injection (`= + - @ | \t \r` & Fullwidth `＝ ＋ － ＠`) & Brand Hygiene | 32 | 32 | 0 | **PASS** |
| **S4** | Paper-Beta Channel Lock Enforcement (`FORGE_BUILD_CHANNEL=paper-beta` → `HTTP 403` + Low-Level Engine Guards) | 28 | 28 | 0 | **PASS** |
| **S5** | Electron Shell, Preload, Zero-PowerShell Boot-Gate Updater, Win32 NSIS `/D=` Quoting & `5/5` Binary Fuses | 56 | 56 | 0 | **PASS** |
| **S6** | Zero-Leak Outbound Network & Secret Hygiene Trap (Telemetry OFF = `0` bytes; Opt-In ON = `0` PII/secrets) | 8 | 8 | 0 | **PASS** |
| **S7** | SQLite Concurrency (WAL), Corrupted Row Quarantine (`{broken json` + structural shape) & Large-Fleet Hydration | 6 | 6 | 0 | **PASS** |
| **TOTAL** | **All 7 Adversarial Security & Stability Batteries** | **764** | **764** | **0** | **764 / 764 PASS** |

---

## Additional `v0.14.8` Targeted Hardening Proofs

- **Updater `"pending"` Marker, Pre-Spawn SHA-512 Re-Verify & Same-Semver `buildId` Protection (`9/9` Hostile Probes PASS):** Confirmed tampered temp installers fail closed before spawn, spawn failures roll back the marker, and a failed same-semver rebuild never triggers live auto-resume.
- **Diagnostic Bundle `O(N)` Linear Privacy Scrubber:** Verified redaction of PEM private keys, JSON-escaped nested secrets (`{\"password\":\"ab\\\"cd ...\"}`), JWTs, Bearer/Basic/Cookie headers, Discord/Slack/Telegram webhooks, Unicode & space-containing Windows user paths (`C:\Users\alice smith`, `C:\Users\José García`), account balances (`BalanceEx`, quoted numbers, camelCase keys), and custom bot names — executing in **`0.83 ms – 5.97 ms`** across 60 KB adversarial ReDoS payloads (`0` tail leaks).
- **Zero-PowerShell & Zero-`reg.exe` Paper-Beta Optics:** Confirmed **`0`** `.ps1`, `.bat`, `.cmd`, `.vbs`, or `.msi` scripts in packaged `resources/`, zero PowerShell/ConHost invocations in `desktop/main.cjs` or `desktop/installer-migration.nsh`, and zero `reg.exe` calls on Paper-Beta boot.
- **Packaged Real-Binary Boot Check (`v0.14.8` Baseline & `v0.14.14` Carry-Forward):** Confirmed on `ForgeHangar-PaperBeta-Setup-0.14.8.exe` (and re-verified for `v0.14.14` fuses, `/paper-beta/` update feed, PE publisher metadata, `0` `.ps1`/`.map`/`.nft.json` files, and `0` `/alpha/` in `standalone/package.json` in [`releases/v0.14.14-binary-inspection.txt`](../releases/v0.14.14-binary-inspection.txt)) that `5/5` Electron V1 fuses are flipped, `--remote-debugging-port` is actively rejected (`exit code 1`), loopback-only `127.0.0.1` boots cleanly (`HTTP 200`), `POST /api/live` fails closed (`HTTP 403`), and `0` bytes are written to telemetry when OFF.
