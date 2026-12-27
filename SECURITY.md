# Security Architecture, Hardening & Vulnerability Disclosure (`v0.14.13`)

> **Release Verified:** `v0.14.13` (`2026-12-27`)  
> **Security Contact:** `support@forgehangar.com`  
> **Canonical `security.txt`:** https://forgehangar.com/.well-known/security.txt  
> **Web Security & API Scope Page:** https://forgehangar.com/security

---

## 1. Local-First Security Architecture

Forge Hangar is designed so users **never** upload exchange API keys, trading balances, or execution logic to a remote server:

- **Loopback-Only Embedded Server (`127.0.0.1`):** Never binds to `0.0.0.0`. Zero inbound ports are opened on the user's firewall or router.
- **Per-Session Auth Token, CSRF & DNS-Rebinding Guards:** Packaged boots inject a per-session random `FORGE_DESKTOP_TOKEN` compared with `crypto.timingSafeEqual`, paired with strict `Host`, `Origin`, and `Sec-Fetch-Site` validation, strict CSP headers, and `httpOnly` + `SameSite=Strict` cookies across all 24 local API routes.
- **Windows DPAPI Local Credential Vault (Future Live Mode):** When users choose to connect live spot exchange keys in future v1.0 builds, keys are encrypted per-Windows-user via Electron 45 async `safeStorage` (Windows DPAPI) — never written in plaintext to SQLite, `localStorage`, git, logs, or diagnostic exports, and never uploaded to Forge Hangar servers. *(Note: DPAPI protects against casual disk inspection and other local OS accounts, not against active malware running inside your own Windows user session — always keep your trading machine clean and use minimal spot-only keys.)*
- **Paper-Beta Channel Lock (`v0.14.13`):** Public Paper-Beta installers bake `buildChannel: "paper-beta"` into `desktop/build-info.json` inside the ASAR-integrity-verified `app.asar`, pinning `FORGE_BUILD_CHANNEL=paper-beta` unconditionally at boot. All live endpoints, `.forgebot.json` imports, fleet hydration, and low-level execution functions fail closed with `HTTP 403` *(note: live execution modules remain gated inside the shared bundle behind this channel lock rather than deleted from source)*. Packaged `resources/app-update.yml` points strictly to `https://releases.forgehangar.com/paper-beta/` (`updaterCacheDirName: forgehangar-updater`), and local storage uses clean `forgehangar.db` / `forgehangar.env` filenames. **Zero exchange API keys are required for any Paper Beta feature** — although the Exchanges tab retains an optional read-only portfolio-view input (with trading keys disabled), **we explicitly advise beta testers NOT to paste any exchange API keys — not even read-only keys — into an unsigned pre-LLC beta.**
- **Zero-PowerShell Native Boot-Gate Updater (`v0.14.8+`):** Checks `releases.forgehangar.com` (strictly host-pinned via `ALLOWED_UPDATE_CHANNEL_HOSTS = new Set(["releases.forgehangar.com"])` + private/IPv6 DNS block; any optional `FORGE_UPDATE_CHANNEL_URL` env override is rejected unless its hostname is strictly `https://releases.forgehangar.com`) in a native Electron splash (`default-src 'none'` CSP), verifies a 512-bit SHA-512 hash immediately before spawning the verified NSIS installer directly (`0` PowerShell scripts, `0` `.ps1`/`.bat`/`.cmd` files shipped; native C++ NSIS `Banner::show` progress indicator), and tracks a `"pending"` marker bound to both `toVersion` and `toBuildId`.
- **Pin Your Binary (Silent Auto-Install OFF by Default):** **Auto-Update** (silent install) is **OFF by default**, and **Auto-Check Updates** can also be toggled **OFF** in Settings so your binary stays pinned with zero contacts to `releases.forgehangar.com` and can be firewalled strictly to your exchange's public/API endpoints. *(Paper Mode remains free forever; early Paper-Beta builds carry a 60-day build window — `2027-02-25` for `v0.14.13` — so beta testers stay on audited patches. Planned Stage 3 v1.0 releases remove forced expiry so audited binaries can be pinned indefinitely.)*
- **Strict External Host Allowlist (Mirrored in In-App Network Transparency Drawer & https://forgehangar.com/privacy):**
  - Market data: `api.kraken.com` / `ws*.kraken.com`, `api.coinbase.com` / `advanced-trade-ws.coinbase.com`, `api.binance.us` / `stream.binance.us` (plus optional `query1.finance.yahoo.com` / `query2.finance.yahoo.com` only when viewing `.EQ` tickers)
  - Optional user-configured alerts (OFF by default): `discord.com` / `discordapp.com` / `api.telegram.org` / user-supplied public HTTPS webhook URL (credentials/webhook tokens go strictly to the user's configured destination, never to Forge Hangar)
  - Optional update manifests & SHA-512 installers: `releases.forgehangar.com` *(note: `bot.forgehangar.com` hosts our standalone Discord server bot `ForgeHangar Sentinel` and is **never** contacted by the desktop app)*
  - Opt-in zero-PII Community Math Lab telemetry: `telemetry.forgehangar.com` (**0 upload bytes when OFF**; clicking manual **Refresh Stats** performs an explicit read-only GET of `/v1/community-stats.json`; Cloudflare terminates HTTPS at the edge while our Worker discards client IPs and writes zero IPs, headers, or device IDs to R2)
- **Local-Only Crashpad & Scrubbed Diagnostic Bundle (`v0.14.8`):** Electron crash minidumps stay strictly local (`uploadToServer: false`, `0` bytes uploaded). The optional 1-click Diagnostic Bundle runs an `O(N)` linear privacy scrubber locally to strip OS paths/usernames, API keys/secrets/PEM blocks/JWTs/cookies/webhooks, account balances, and custom bot names before saving a local reviewable `.txt` file.
- **Transport Security & DNS (`TLS 1.2 / TLS 1.3` + HSTS + DMARC):** `forgehangar.com`, `releases.forgehangar.com`, and `telemetry.forgehangar.com` serve HTTPS via Cloudflare Edge (`TLS 1.2` / `TLS 1.3`, TLS 1.3 preferred) with `Strict-Transport-Security: max-age=31536000; includeSubDomains` and strict `p=reject` DMARC.

---

## 2. Electron Binary Hardening (`@electron/fuses` — 5/5 Locked)

Every packaged `paper-beta` build of `ForgeHangar.exe` is verified post-pack with `@electron/fuses read`:

| Fuse | Verified State | Why It Matters |
| :--- | :---: | :--- |
| `RunAsNode` | **Disabled** | Prevents the Electron binary from being abused as a standalone Node runtime |
| `EnableNodeOptionsEnvironmentVariable` | **Disabled** | Blocks `NODE_OPTIONS` environment injection attacks |
| `EnableNodeCliInspectArguments` | **Disabled** | Blocks `--inspect` / remote debugger attachment in packaged builds |
| `OnlyLoadAppFromAsar` | **Enabled** | Prevents loading untrusted loose JS files from disk outside the ASAR archive |
| `EnableEmbeddedAsarIntegrityValidation` | **Enabled** | Validates ASAR integrity hash at runtime against tamper |

In addition, packaged builds disable DevTools, disable `Auxclick`, strip all source maps (`29` `.map` files removed in `v0.14.8`), run the embedded server via `utilityProcess.fork`, and actively exit (`exit code 1`) on `--inspect` / `--remote-debugging-port` flags. Doyensec Electronegativity static analysis reports **`0` Critical · `0` High · `0` Certain** findings.

---

## 3. Unsigned Paper-Beta Status, Closed-Source Model & Stage 3 Commitments

- **Why Closed Source:** Forge Hangar is a commercial buy-once product (never monthly subscription rent), so the strategy engine stays proprietary. Instead of asking for blind trust, we publish keyless Paper Beta, our open-source MIT CSV accounting verifier ([`scripts/verify-math-csv.mjs`](./scripts/verify-math-csv.mjs), [`LICENSE`](./LICENSE)), full network transparency, and binary pinning. Good-faith local security, privacy, and checksum verification is explicitly permitted by our Paper-Beta EULA.
- **Current Status (`v0.14.13`):** Unsigned Free Open Paper Beta (pre-LLC). Windows Defender SmartScreen will show *"Unknown publisher"* until Stage 3.
  1. Confirm the `SHA-256` hash matches [`releases/v0.14.13-checksums.txt`](./releases/v0.14.13-checksums.txt) across both Cloudflare R2 and GitHub Release `v0.14.13`, and review [`releases/v0.14.13-binary-inspection.txt`](./releases/v0.14.13-binary-inspection.txt).
  2. Inspect the live VirusTotal FILE scan linked on https://forgehangar.com/security *(scans the unsigned NSIS package, not full runtime traffic)*.
  3. Test inside **Windows Sandbox** or a disposable VM first.
- **Stage 3 Commitment (Before Accepting `$1` or Enabling Public Live Mode):** Form US LLC + Registered Agent, sign all public installers with a hardware-token **EV Code-Signing Certificate**, publish signed release manifests & SBOM, and commission an **independent third-party human security audit** of the closed binary, credential vault, and update pipeline (publishing the unedited report in this repo).

---

## 4. Reporting a Vulnerability

If you discover a security issue in Forge Hangar, the installer/updater pipeline, or `forgehangar.com`:

- **Email:** `support@forgehangar.com` (subject: `[SECURITY] ...`)
- **Do not** publicly post exploit details or include personal API keys/secrets in reports.
- Please include reproduction steps, affected version, and expected vs. actual behavior. Verified security findings receive public changelog credit (if desired).
