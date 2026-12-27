# Forge Hangar — Public Verification, Security & Math-Proof Repository

> **Official Site:** https://forgehangar.com  
> **Official Discord:** https://discord.gg/w8cEdAYcxF  
> **Security / Support:** `support@forgehangar.com`  
> **Current Public Build:** `v0.14.14` — Free Open Paper Beta (Windows x64, 100% Keyless Paper-Only · Launching Dec 28, 2026)

**"They lost your trust. So we made it so you only need to trust you."**

Forge Hangar is a commercial buy-once desktop product (zero subscription rent), so the proprietary strategy engine source code remains closed. Instead of asking anyone for blind trust, this repository publishes **every independently checkable receipt** — binary hashes, hardening specs, exact API permission rules, raw sample trade CSVs, a readable **MIT-licensed open-source CSV math verifier**, and full pre-launch torture & bug-patch logs.

---

## 1. Don't Trust Us — Verify the Binary & Your Own Trade Math

`v0.14.14` is an **unsigned Pre-LLC Free Open Paper Beta** (EV Code Signing, LLC registration, SBOM, signed manifests, and an independent third-party human binary audit are gated for Stage 3 before accepting `$1`). Because it is unsigned, Windows SmartScreen will display *"Unknown publisher"*.

We **actively recommend** paranoid operational security before running any new binary:

1. **Verify the SHA-256 Checksum in PowerShell (Compare Against Both Cloudflare R2 and GitHub Release `v0.14.14`):**
   ```powershell
   Get-FileHash .\ForgeHangar-PaperBeta-Setup-0.14.14.exe -Algorithm SHA256
   ```
   Expected SHA-256 (`v0.14.14` Paper-Beta, `130,946,784` bytes):
   ```text
   3128AA8E8D1C9D4E921CA93D31C210FB5530C141A21A2166ABE614FAB7D98BB8
   ```
2. **Inspect the Live Public VirusTotal FILE Scan (`0 Detections`):**  
   https://www.virustotal.com/gui/file/3128aa8e8d1c9d4e921ca93d31c210fb5530c141a21a2166abe614fab7d98bb8/detection  
   *(Note: AV scans inspect the unsigned NSIS package, not full runtime traffic — always verify runtime network behavior externally in Windows Sandbox + Wireshark.)*
3. **Test Inside Windows Sandbox or an Isolated VM First:**  
   Paper Beta requires **zero login, zero email, and zero exchange API keys** — `desktop/build-info.json` inside the ASAR-integrity-verified `app.asar` unconditionally pins `FORGE_BUILD_CHANNEL=paper-beta`, gating live routes fail-closed (`HTTP 403`; live code remains gated inside the shared bundle rather than deleted from source). Although the Exchanges tab retains an optional read-only portfolio-view box (with trading keys disabled), **we explicitly advise NOT entering any API keys — even read-only — into an unsigned pre-LLC beta.**
4. **Independently Audit Every Trade With Our Open-Source Verifier (`MIT`, Zero Dependencies):**
   ```bash
   # Clone this verification repo and audit all published sample CSVs & the 180,000-run ledger:
   git clone https://github.com/ForgeHangar/verify.git
   cd verify
   node scripts/verify-math-csv.mjs

   # Or verify ANY Trade History / Generic Paper CSV exported from your own Forge Hangar app:
   node scripts/verify-math-csv.mjs path/to/your-exported-fills.csv
   ```
5. **Pin Your Binary & Verify Traffic in Wireshark:**  
   Toggle **Auto-Check Updates** and **Auto-Update** OFF in Settings if you want to pin your exact binary with zero calls to `releases.forgehangar.com`, and cross-check live traffic against the in-app **Network Transparency Drawer** and https://forgehangar.com/privacy.

---

## 2. What Is Published in This Repo (`v0.14.14`)

| File | What You Can Audit |
| :--- | :--- |
| [`scripts/verify-math-csv.mjs`](./scripts/verify-math-csv.mjs) ([`LICENSE`](./LICENSE)) | **Open-source (MIT) zero-dependency CSV & ledger accounting verifier** — checks internal arithmetic & balance conservation (equity conservation, full fill-by-fill balance/fee/P&L reconciliation, rung-price notional `<= $0.02`, avg-cost P&L `<= $0.01`, `qty * price == notional`, monotonic timestamps, non-empty unique fill IDs, zero `NaN`/`Infinity`, fail-closed on unstructured CSVs) on published samples and your own Paper Mode exports *(verifies exported math consistency; does not re-execute the closed-source engines or attest binary safety)* |
| [`SECURITY.md`](./SECURITY.md) | Threat model, `5/5` `@electron/fuses` lock, Zero-PowerShell Boot-Gate Updater (`FORGE_UPDATE_CHANNEL_URL` host-pinned to `releases.forgehangar.com`), binary pinning, `127.0.0.1` loopback CSRF/DNS-rebinding guards, DPAPI vault design, vulnerability disclosure |
| [`API-SCOPES.md`](./API-SCOPES.md) | Exact Exchange API Scope & Permission Matrix (Paper Beta = **0 keys**; Future v1.0 Live Mode = minimal Spot-Trade-Only scopes, Withdraw/Margin forbidden, including Binance.US toggle explanation) |
| [`CONSTITUTION.md`](./CONSTITUTION.md) | Non-negotiable legal, non-custodial, anti-hype marketing, and engineering rules enforced on every release |
| [`math-proofs/bot-verification-ledger.json`](./math-proofs/bot-verification-ledger.json) | Publisher-run 64-bit SHA-256 engine prefix hash ledger across 21 strategies (`18` built engines × `10,000` runs = **`180,000` runs**, `0` discrepancies, verified identical on `v0.14.14`; `17` active + `1` staged) |
| [`math-proofs/METHODOLOGY.md`](./math-proofs/METHODOLOGY.md) | Exact formulas for `INV-01` through `INV-08`, canonical exchange fee schedules, Conservative `0.05%` touch-through fill realism, and Excel/Node audit instructions |
| [`math-proofs/QUANT-TORTURE-REPORT.md`](./math-proofs/QUANT-TORTURE-REPORT.md) | **Publisher-Run Quant Torture v1 (`B1–B6`):** **`2,981 / 2,981` PASS** (`0` defects across Parameter Jitter, Walk-Forward OOS, Fee Death Points, 1,700-path Monte Carlo, Paper-Twin Drift & 8 Exchange Chaos fixtures — plus [`quant-torture-summary.csv`](./math-proofs/quant-torture-summary.csv)) |
| [`math-proofs/QUANT-TORTURE-V2-REPORT.md`](./math-proofs/QUANT-TORTURE-V2-REPORT.md) | **Publisher-Run Quant Torture v2 (`B7–B10`):** Look-ahead truncation invariance (`100%`), `2,200` `fast-check` fuzz paths + `88/88` poison-quote probes, textbook indicator/FIFO/avg-cost differential oracles, and `40,002`-fill `10^18` `BigInt` shadow ledger (`<= $3.26e-9` drift) |
| [`math-proofs/sample-audit-csvs/`](./math-proofs/sample-audit-csvs/) | `v0.14.10+` engine-generated sample Audit CSVs across Bull Rally `+65%`, **Flash Crash `-45%` (real losing drawdowns shown honestly)**, Sideways Chop `±12%` (showing real `Dynamic RSI DCA` vs. `Scheduled DCA` divergence), and a complete `49/49` fill-by-fill Grid Layer reconciliation log (`$0.0000000000` drift) |
| [`qa-audits/SECURITY-TORTURE-REPORT.md`](./qa-audits/SECURITY-TORTURE-REPORT.md) | **Publisher-Run 7-Battery Adversarial Security Torture Suite (`S1–S7`):** **`764 / 764` PASS** + Doyensec Electronegativity Electron SAST (`0` Critical / `0` High / `0` Certain) |
| [`qa-audits/SUMMARY.md`](./qa-audits/SUMMARY.md) | Summary of **20 consecutive publisher-run pre-release QA audits** (`671/671` isolated tests, `0` prod vulnerabilities, `0` leaked secrets, and real pre-launch bugs caught & converted into permanent CI tests) |
| [`releases/v0.14.14-checksums.txt`](./releases/v0.14.14-checksums.txt) & [`v0.14.14-binary-inspection.txt`](./releases/v0.14.14-binary-inspection.txt) | Official `v0.14.14` SHA-256, MD5, SHA-512 checksums, exact file size, verbatim `resources/app-update.yml`, `@electron/fuses read` (`5/5`), clean `forgehangar.db` boot output, and GitHub Release binary mirror |
| [`releases/CHANGELOG.md`](./releases/CHANGELOG.md) | Versioned public release history (`v0.13.6` → `v0.14.14`) |

---

## 3. Operator & Non-Custodial Disclosure

- **Operator:** Independent solo US developer (`Kub` / Forge Hangar) running a `$0` Free Open Paper Beta to validate demand before Stage 3 LLC incorporation, EV code signing, and independent human security auditing.
- **Software Tool Only:** Forge Hangar is strictly user-configured local desktop execution and simulation software — never financial, investment, or tax advice. Simulated and paper results are hypothetical and do not guarantee future performance.
