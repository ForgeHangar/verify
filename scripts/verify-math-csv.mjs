#!/usr/bin/env node
/**
 * Forge Hangar — Open-Source Independent CSV & Ledger Math Verifier (MIT License)
 * Zero dependencies. Runs on Node.js 18+. See LICENSE in repository root.
 *
 * Anyone can read every line of this script and run it against:
 *   1. The published sample Audit CSVs & ledger in this repository:
 *        node scripts/verify-math-csv.mjs
 *   2. Any Trade History or Generic Paper/Live Tax CSV exported directly from
 *      your own local Forge Hangar desktop app:
 *        node scripts/verify-math-csv.mjs path/to/your-export.csv
 *
 * Scope — What this verifies (and what it does NOT claim):
 *   - VERIFIES internal accounting & arithmetic conservation on exported CSVs:
 *       * Non-empty CSVs (0-row files and unrecognized headers fail closed)
 *       * Market Lab summary CSVs: equity & return conservation (ending - starting === net return),
 *         vs_hodl_pct parity, non-negative fees/slippage, finite numbers, 0 health issues
 *       * Structured Fill Audit Logs: fill-by-fill running cash/coin balance conservation,
 *         independent rung-price notional check (<= $0.02), fee-inclusive avg-cost realized P&L
 *         check (<= $0.01), fee & P&L summation, and RECONCILIATION_SUMMARY exact parity
 *       * Generic Tax/Fill CSVs: per-row qty * price === notional (<= 0.01% / $0.02),
 *         non-negative fees, valid monotonic timestamps, unique non-empty Order/Fill IDs,
 *         zero NaN/Infinity/undefined leaks (note: standalone Tax CSVs lack starting-balance
 *         columns, so full cash/P&L conservation requires a Structured Fill Audit Log)
 *   - DOES NOT re-execute the closed-source trading engines, independently attest exchange-side
 *     fill authenticity, or audit the desktop binary (use Windows Sandbox, SHA-256/VirusTotal,
 *     and external Wireshark/firewall inspection for binary verification).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const EPS_USD = 0.02;
const EPS_PCT = 0.02;
const EPS_FILL_USD = 0.001;
const EPS_FILL_BASE = 0.00001;
const EPS_ROW_MTM = 0.05; // Allows 2-decimal display rounding on price_usd

/** Minimal RFC-4180 CSV parser (handles quoted commas & escaped quotes). */
function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      field = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((c) => c.trim() !== "")) rows.push(row);
  }
  if (rows.length === 0) return { headers: [], records: [] };
  const headers = rows[0].map((h) => h.trim());
  const records = rows.slice(1).map((cols) => {
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = (cols[j] ?? "").trim();
    }
    return obj;
  });
  return { headers, records };
}

function num(val) {
  if (val === undefined || val === null || val === "") return NaN;
  const cleaned = String(val).replace(/^'/, "").replace(/[$,]/g, "").trim();
  if (cleaned === "") return NaN;
  return Number(cleaned);
}

function hasPoisonToken(record, ignoreCols = new Set()) {
  for (const [k, v] of Object.entries(record)) {
    if (ignoreCols.has(k)) continue;
    // Strip legitimate strategy label "Infinity Grid" before scanning for JS Infinity
    const stripped = String(v).replace(/Infinity\s+Grid/gi, "");
    if (/\b(NaN|undefined|-?Infinity)\b/.test(stripped)) {
      return `${k}="${v}"`;
    }
  }
  return null;
}

function verifyMarketLabSummaryCsv(filePath, records) {
  const failures = [];
  if (records.length === 0) {
    failures.push("CSV contains 0 data rows");
    return { format: "market_lab_summary", filePath, rows: 0, failures };
  }

  let checked = 0;
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    const rowLabel = `row ${i + 2} (${r.strategy_key || "unknown"})`;
    // Profit factor is legitimately Infinity when a run has winning sells and zero losing sells
    const poison = hasPoisonToken(r, new Set(["profit_factor"]));
    if (poison) failures.push(`${rowLabel}: poison value ${poison}`);

    const startEq = num(r.starting_equity_usd);
    const endEq = num(r.ending_equity_usd);
    const netUsd = num(r.net_return_usd);
    const netPct = num(r.net_return_pct);
    const hodlPct = num(r.hodl_return_pct);
    const vsHodlPct = num(r.vs_hodl_pct);
    const fees = num(r.fees_paid_usd);
    const slip = num(r.slippage_cost_usd);
    const dd = num(r.max_drawdown_pct);
    const health = num(r.health_issues_count);

    if (!Number.isFinite(startEq) || startEq <= 0) {
      failures.push(`${rowLabel}: invalid starting_equity_usd (${r.starting_equity_usd})`);
    }
    if (!Number.isFinite(endEq) || endEq < 0) {
      failures.push(`${rowLabel}: negative/invalid ending_equity_usd (${r.ending_equity_usd})`);
    }
    if (!Number.isFinite(netUsd)) {
      failures.push(`${rowLabel}: missing/invalid net_return_usd (${r.net_return_usd})`);
    } else if (Number.isFinite(startEq) && Number.isFinite(endEq)) {
      if (Math.abs((endEq - startEq) - netUsd) > EPS_USD) {
        failures.push(`${rowLabel}: equity conservation drift (${endEq} - ${startEq} != ${netUsd})`);
      }
    }
    if (!Number.isFinite(netPct)) {
      failures.push(`${rowLabel}: missing/invalid net_return_pct (${r.net_return_pct})`);
    } else if (Number.isFinite(startEq) && startEq > 0 && Number.isFinite(endEq)) {
      const expectedPct = ((endEq - startEq) / startEq) * 100;
      if (Math.abs(expectedPct - netPct) > EPS_PCT) {
        failures.push(`${rowLabel}: net_return_pct mismatch (${expectedPct.toFixed(4)} != ${netPct})`);
      }
    }
    if ("hodl_return_pct" in r && !Number.isFinite(hodlPct)) {
      failures.push(`${rowLabel}: missing/invalid hodl_return_pct (${r.hodl_return_pct})`);
    }
    if ("vs_hodl_pct" in r && !Number.isFinite(vsHodlPct)) {
      failures.push(`${rowLabel}: missing/invalid vs_hodl_pct (${r.vs_hodl_pct})`);
    }
    if (Number.isFinite(netPct) && Number.isFinite(hodlPct) && Number.isFinite(vsHodlPct)) {
      if (Math.abs((netPct - hodlPct) - vsHodlPct) > EPS_PCT) {
        failures.push(`${rowLabel}: vs_hodl_pct mismatch (${netPct} - ${hodlPct} != ${vsHodlPct})`);
      }
    }
    if (!Number.isFinite(fees) || fees < 0) {
      failures.push(`${rowLabel}: negative/invalid fees_paid_usd (${r.fees_paid_usd})`);
    }
    if (!Number.isFinite(slip) || slip < 0) {
      failures.push(`${rowLabel}: negative/invalid slippage_cost_usd (${r.slippage_cost_usd})`);
    }
    if (!Number.isFinite(dd) || dd < 0 || dd > 100.01) {
      failures.push(`${rowLabel}: out-of-range max_drawdown_pct (${r.max_drawdown_pct})`);
    }
    if (!Number.isFinite(health) || health !== 0) {
      failures.push(`${rowLabel}: invalid/nonzero health_issues_count (${r.health_issues_count})`);
    }
    checked++;
  }
  return { format: "market_lab_summary", filePath, rows: checked, failures };
}

function verifyGenericReconciledTaxCsv(filePath, headers, records) {
  const failures = [];
  if (records.length === 0) {
    failures.push("CSV contains 0 data rows");
    return { format: "generic_reconciled_fills", filePath, rows: 0, failures };
  }

  const headerSet = new Set(headers);
  const hasFillIdCol =
    headerSet.has("Order / Fill ID") ||
    headerSet.has("Fill ID") ||
    headerSet.has("Order ID");

  let buys = 0;
  let sells = 0;
  let totalFees = 0;
  let totalNotional = 0;
  let prevTsMs = -Infinity;
  let outOfOrderTimestamps = 0;
  const seenFillIds = new Set();
  const assetTotals = new Map();

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    const rowLabel = `row ${i + 2}`;
    const poison = hasPoisonToken(r);
    if (poison) failures.push(`${rowLabel}: poison value ${poison}`);

    const ts = r["Timestamp (UTC)"] ?? r["Timestamp"] ?? r["timestamp_iso"];
    if (ts !== undefined) {
      const tsMs = Date.parse(ts);
      if (!Number.isFinite(tsMs)) {
        failures.push(`${rowLabel}: invalid timestamp "${ts}"`);
      } else {
        if (tsMs < prevTsMs) outOfOrderTimestamps++;
        prevTsMs = tsMs;
      }
    }

    const fillId = (r["Order / Fill ID"] || r["Fill ID"] || r["Order ID"] || "").trim();
    if (hasFillIdCol && !fillId) {
      failures.push(`${rowLabel}: empty Order/Fill ID`);
    } else if (fillId) {
      if (seenFillIds.has(fillId)) {
        failures.push(`${rowLabel}: duplicate Order/Fill ID "${fillId}"`);
      }
      seenFillIds.add(fillId);
    }

    const qty = num(r["Base Quantity"]);
    const price = num(r["Price"]);
    const notional = num(r["Quote Notional"]);
    const fee = num(r["Fee Amount"]);
    const side = (r["Side"] || "").toLowerCase();
    const asset = (r["Base Asset"] || r["Pair"] || "ASSET").trim();

    if (!Number.isFinite(qty) || qty <= 0) failures.push(`${rowLabel}: invalid Base Quantity (${r["Base Quantity"]})`);
    if (!Number.isFinite(price) || price <= 0) failures.push(`${rowLabel}: invalid Price (${r["Price"]})`);
    if (!Number.isFinite(notional) || notional <= 0) failures.push(`${rowLabel}: invalid Quote Notional (${r["Quote Notional"]})`);
    if (!Number.isFinite(fee) || fee < 0) failures.push(`${rowLabel}: negative/invalid Fee Amount (${r["Fee Amount"]})`);

    const expectedNotional = qty * price;
    const tol = Math.max(EPS_USD, notional * 0.0001);
    if (Number.isFinite(expectedNotional) && Number.isFinite(notional) && Math.abs(expectedNotional - notional) > tol) {
      failures.push(`${rowLabel}: qty*price (${expectedNotional.toFixed(4)}) != notional (${notional})`);
    }
    if (side === "buy") buys++;
    else if (side === "sell") sells++;
    else failures.push(`${rowLabel}: unexpected Side "${r["Side"]}"`);

    if (Number.isFinite(fee)) totalFees += fee;
    if (Number.isFinite(notional)) totalNotional += notional;
    if (Number.isFinite(qty)) {
      const prev = assetTotals.get(asset) || { bought: 0, sold: 0 };
      if (side === "buy") prev.bought += qty;
      else if (side === "sell") prev.sold += qty;
      assetTotals.set(asset, prev);
    }
  }

  if (outOfOrderTimestamps > 0) {
    failures.push(`non-monotonic timestamps detected (${outOfOrderTimestamps} out-of-order row(s))`);
  }
  const netAssetsSummary = [...assetTotals.entries()]
    .map(([a, t]) => `${a}:+${t.bought.toFixed(6)}/-${t.sold.toFixed(6)}`)
    .join(" ");

  return {
    format: "generic_reconciled_fills",
    filePath,
    rows: records.length,
    summary: `buys=${buys}, sells=${sells}, notional=$${totalNotional.toFixed(2)}, fees=$${totalFees.toFixed(4)}, flow=[${netAssetsSummary}]`,
    failures,
  };
}

function parseReconciliationDetail(detail) {
  const fields = {};
  for (const part of String(detail || "").split("|")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    const firstToken = rawVal.split(/\s+/)[0];
    fields[key] = num(firstToken);
  }
  return fields;
}

function verifyFillLogCsv(filePath, headers, records) {
  const failures = [];
  if (records.length === 0) {
    failures.push("CSV contains 0 data rows");
    return { format: "fill_audit_log", filePath, rows: 0, failures };
  }

  const headerSet = new Set(headers);
  const hasStructuredLedgerCols =
    headerSet.has("base_delta") &&
    headerSet.has("quote_delta") &&
    headerSet.has("fee_usd") &&
    headerSet.has("realized_pnl_delta_usd") &&
    headerSet.has("quote_balance_after") &&
    headerSet.has("base_balance_after") &&
    headerSet.has("equity_after_usd");

  if (!hasStructuredLedgerCols) {
    failures.push(
      "Fill log is missing structured ledger columns (base_delta, quote_delta, fee_usd, realized_pnl_delta_usd, quote_balance_after, base_balance_after, equity_after_usd); refusing unverified PASS",
    );
    return { format: "fill_audit_log_unstructured", filePath, rows: records.length, failures };
  }

  let fillRows = 0;
  let buys = 0;
  let sells = 0;
  let totalFees = 0;
  let sumBaseDelta = 0;
  let sumQuoteDelta = 0;
  let sumRealizedPnl = 0;
  let prevTimeMs = -Infinity;
  let prevQuoteAfter = null;
  let prevBaseAfter = null;
  let runningCostBasisUsd = 0;
  let runningBaseQty = 0;
  let initialBaseQty = 0;
  let initializedFromInitialBase = false;
  let avgCostChecks = 0;
  let rungNotionalChecks = 0;
  let summaryRow = null;
  let summaryRowLabel = "";

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    const rowLabel = `row ${i + 2}`;
    const poison = hasPoisonToken(r);
    if (poison) failures.push(`${rowLabel}: poison value ${poison}`);

    const isSummary = r["event_index"] === "RECONCILIATION_SUMMARY" || r["action"] === "audit_check";
    const ts = r["timestamp_iso"] || r["Timestamp (UTC)"] || "";
    const tsMs = Date.parse(ts);
    if (!Number.isFinite(tsMs)) {
      failures.push(`${rowLabel}: invalid timestamp "${ts}"`);
    } else if (tsMs < prevTimeMs && r["event_index"] !== undefined) {
      failures.push(`${rowLabel}: non-monotonic timestamp (${ts})`);
    }
    if (Number.isFinite(tsMs)) prevTimeMs = tsMs;

    const price = num(r["price_usd"] ?? r["Price (USD)"]);
    if (!Number.isFinite(price) || price <= 0) {
      failures.push(`${rowLabel}: invalid price (${r["price_usd"] ?? r["Price (USD)"]})`);
    }

    if (isSummary) {
      if (summaryRow) {
        failures.push(`${rowLabel}: duplicate RECONCILIATION_SUMMARY row`);
      }
      summaryRow = r;
      summaryRowLabel = rowLabel;
      continue;
    }

    fillRows++;
    const action = (r["action"] || r["Action"] || "").toLowerCase();
    const isBuy = action.includes("buy");
    const isSell = action.includes("sell");
    if (isBuy) buys++;
    else if (isSell) sells++;

    if (hasStructuredLedgerCols) {
      const baseDelta = num(r["base_delta"]);
      const quoteDelta = num(r["quote_delta"]);
      const feeUsd = num(r["fee_usd"]);
      const realizedDelta = num(r["realized_pnl_delta_usd"]);
      const quoteAfter = num(r["quote_balance_after"]);
      const baseAfter = num(r["base_balance_after"]);
      const equityAfter = num(r["equity_after_usd"]);

      if (!Number.isFinite(baseDelta)) failures.push(`${rowLabel}: invalid base_delta`);
      if (!Number.isFinite(quoteDelta)) failures.push(`${rowLabel}: invalid quote_delta`);
      if (!Number.isFinite(feeUsd) || feeUsd < 0) failures.push(`${rowLabel}: negative/invalid fee_usd`);
      if (!Number.isFinite(realizedDelta)) failures.push(`${rowLabel}: invalid realized_pnl_delta_usd`);
      if (!Number.isFinite(quoteAfter) || quoteAfter < -1e-6) failures.push(`${rowLabel}: negative/invalid quote_balance_after`);
      if (!Number.isFinite(baseAfter) || baseAfter < -1e-8) failures.push(`${rowLabel}: negative/invalid base_balance_after`);
      if (!Number.isFinite(equityAfter) || equityAfter < 0) failures.push(`${rowLabel}: negative/invalid equity_after_usd`);

      if (isBuy && Number.isFinite(baseDelta) && Number.isFinite(quoteDelta)) {
        if (baseDelta <= 0 || quoteDelta >= 0) {
          failures.push(`${rowLabel}: buy fill must have base_delta > 0 and quote_delta < 0`);
        }
      }
      if (isSell && Number.isFinite(baseDelta) && Number.isFinite(quoteDelta)) {
        if (baseDelta >= 0 || quoteDelta <= 0) {
          failures.push(`${rowLabel}: sell fill must have base_delta < 0 and quote_delta > 0`);
        }
      }

      if (prevQuoteAfter !== null && Number.isFinite(quoteDelta) && Number.isFinite(quoteAfter)) {
        if (Math.abs((prevQuoteAfter + quoteDelta) - quoteAfter) > EPS_FILL_USD) {
          failures.push(
            `${rowLabel}: quote balance discontinuity (${prevQuoteAfter} + ${quoteDelta} != ${quoteAfter})`,
          );
        }
      }
      if (prevBaseAfter !== null && Number.isFinite(baseDelta) && Number.isFinite(baseAfter)) {
        if (Math.abs((prevBaseAfter + baseDelta) - baseAfter) > EPS_FILL_BASE) {
          failures.push(
            `${rowLabel}: base balance discontinuity (${prevBaseAfter} + ${baseDelta} != ${baseAfter})`,
          );
        }
      }
      if (Number.isFinite(quoteAfter) && Number.isFinite(baseAfter) && Number.isFinite(price) && Number.isFinite(equityAfter)) {
        const mtm = quoteAfter + baseAfter * price;
        if (Math.abs(mtm - equityAfter) > EPS_ROW_MTM) {
          failures.push(
            `${rowLabel}: mark-to-market equity drift (${mtm.toFixed(6)} != ${equityAfter.toFixed(6)})`,
          );
        }
      }

      // Initialize running inventory from pre-existing coin-funded base if first fill shows starting crypto > 0
      if (!initializedFromInitialBase && Number.isFinite(baseAfter) && Number.isFinite(baseDelta)) {
        const inferredStartBase = baseAfter - baseDelta;
        if (inferredStartBase > 1e-8 && Number.isFinite(price)) {
          initialBaseQty = inferredStartBase;
          runningBaseQty = inferredStartBase;
          runningCostBasisUsd = inferredStartBase * price;
        }
        initializedFromInitialBase = true;
      }

      // Independent rung-price notional & fee-inclusive average-cost realized P&L verification
      const detail = r["reason_and_fill_detail"] || "";
      const rungMatch =
        detail.match(/at rung \$([\d,]+(?:\.\d+)?)/i) ||
        detail.match(/for \$[\d,]+(?:\.\d+)? at \$([\d,]+(?:\.\d+)?)/i);
      if (rungMatch && Number.isFinite(baseDelta) && Number.isFinite(quoteDelta) && Number.isFinite(feeUsd)) {
        const execPrice = num(rungMatch[1]);
        if (Number.isFinite(execPrice) && execPrice > 0) {
          if (isBuy) {
            const expectedNetNotional = (-quoteDelta) - feeUsd;
            const actualNotional = baseDelta * execPrice;
            if (Math.abs(actualNotional - expectedNetNotional) > 0.02) {
              failures.push(
                `${rowLabel}: buy rung notional mismatch (${actualNotional.toFixed(4)} != ${expectedNetNotional.toFixed(4)})`,
              );
            }
          } else if (isSell) {
            const expectedGrossProceeds = quoteDelta + feeUsd;
            const actualProceeds = (-baseDelta) * execPrice;
            if (Math.abs(actualProceeds - expectedGrossProceeds) > 0.02) {
              failures.push(
                `${rowLabel}: sell rung notional mismatch (${actualProceeds.toFixed(4)} != ${expectedGrossProceeds.toFixed(4)})`,
              );
            }
          }
          rungNotionalChecks++;
        }
      }

      if (isBuy && Number.isFinite(baseDelta) && Number.isFinite(quoteDelta)) {
        runningCostBasisUsd += -quoteDelta;
        runningBaseQty += baseDelta;
        if (Number.isFinite(realizedDelta) && Math.abs(realizedDelta) > EPS_FILL_USD) {
          failures.push(`${rowLabel}: buy fill must have 0 realized P&L (got ${realizedDelta})`);
        }
      } else if (isSell && Number.isFinite(baseDelta) && Number.isFinite(quoteDelta) && Number.isFinite(realizedDelta)) {
        const soldQty = -baseDelta;
        if (runningBaseQty + 1e-8 < soldQty) {
          failures.push(`${rowLabel}: sell qty (${soldQty}) exceeds tracked base inventory (${runningBaseQty})`);
        } else if (runningBaseQty > 0) {
          const avgCost = runningCostBasisUsd / runningBaseQty;
          const costRemoved = soldQty * avgCost;
          const expectedRealized = quoteDelta - costRemoved;
          if (Math.abs(expectedRealized - realizedDelta) > 0.01) {
            failures.push(
              `${rowLabel}: avg-cost realized P&L mismatch (expected ${expectedRealized.toFixed(6)}, got ${realizedDelta.toFixed(6)})`,
            );
          }
          runningCostBasisUsd = Math.max(0, runningCostBasisUsd - costRemoved);
          runningBaseQty = Math.max(0, runningBaseQty - soldQty);
          avgCostChecks++;
        }
      }

      if (Number.isFinite(baseDelta)) sumBaseDelta += baseDelta;
      if (Number.isFinite(quoteDelta)) sumQuoteDelta += quoteDelta;
      if (Number.isFinite(feeUsd)) totalFees += feeUsd;
      if (Number.isFinite(realizedDelta)) sumRealizedPnl += realizedDelta;
      if (Number.isFinite(quoteAfter)) prevQuoteAfter = quoteAfter;
      if (Number.isFinite(baseAfter)) prevBaseAfter = baseAfter;
    } else {
      const detail = r["reason_and_fill_detail"] || r["Execution Details"] || "";
      const feeMatch =
        detail.match(/(?:maker|taker|fee)\s*(?:fee\s*)?\$?([\d,]+(?:\.\d+)?)/i) ||
        detail.match(/after a \$([\d,]+(?:\.\d+)?) (?:maker|taker) fee/i);
      if (feeMatch) {
        const feeVal = num(feeMatch[1]);
        if (!Number.isFinite(feeVal) || feeVal < 0) {
          failures.push(`${rowLabel}: negative/invalid parsed fee`);
        } else {
          totalFees += feeVal;
        }
      }
    }
  }

  let reconciledTag = "";
  if (!summaryRow) {
    failures.push("Missing required RECONCILIATION_SUMMARY row in structured fill audit log; refusing unverified PASS");
  }
  if (summaryRow) {
    const s = parseReconciliationDetail(summaryRow["reason_and_fill_detail"]);
    const summaryPrice = num(summaryRow["price_usd"]);
    const requiredKeys = [
      "starting_equity",
      "ending_quote",
      "ending_base",
      "ending_equity",
      "realized_pnl",
      "unrealized_pnl",
      "fees_paid",
    ];
    for (const k of requiredKeys) {
      if (!Number.isFinite(s[k])) {
        failures.push(`${summaryRowLabel}: missing/invalid summary field "${k}"`);
      }
    }
    if (Number.isFinite(s.total_fill_ticks) && fillRows !== s.total_fill_ticks) {
      failures.push(`${summaryRowLabel}: fill row count (${fillRows}) != total_fill_ticks (${s.total_fill_ticks})`);
    }
    if (Number.isFinite(s.buys) && buys !== s.buys) {
      failures.push(`${summaryRowLabel}: buy count (${buys}) != summary buys (${s.buys})`);
    }
    if (Number.isFinite(s.sells) && sells !== s.sells) {
      failures.push(`${summaryRowLabel}: sell count (${sells}) != summary sells (${s.sells})`);
    }
    if (Number.isFinite(s.ending_quote) && Number.isFinite(s.ending_base) && Number.isFinite(summaryPrice) && Number.isFinite(s.ending_equity)) {
      const calcMtm = s.ending_quote + s.ending_base * summaryPrice;
      if (Math.abs(calcMtm - s.ending_equity) > EPS_FILL_USD) {
        failures.push(`${summaryRowLabel}: summary MTM mismatch (${calcMtm.toFixed(6)} != ${s.ending_equity})`);
      }
    }
    if (Number.isFinite(s.starting_equity) && Number.isFinite(s.realized_pnl) && Number.isFinite(s.unrealized_pnl) && Number.isFinite(s.ending_equity)) {
      const calcEq = s.starting_equity + s.realized_pnl + s.unrealized_pnl;
      if (Math.abs(calcEq - s.ending_equity) > EPS_FILL_USD) {
        failures.push(`${summaryRowLabel}: summary P&L conservation mismatch (${calcEq.toFixed(6)} != ${s.ending_equity})`);
      }
    }
    if (hasStructuredLedgerCols) {
      if (Number.isFinite(s.fees_paid) && Math.abs(totalFees - s.fees_paid) > EPS_FILL_USD) {
        failures.push(`${summaryRowLabel}: summed fill fees (${totalFees.toFixed(6)}) != summary fees_paid (${s.fees_paid})`);
      }
      if (Number.isFinite(s.realized_pnl) && Math.abs(sumRealizedPnl - s.realized_pnl) > EPS_FILL_USD) {
        failures.push(`${summaryRowLabel}: summed realized P&L (${sumRealizedPnl.toFixed(6)}) != summary realized_pnl (${s.realized_pnl})`);
      }
      if (initialBaseQty === 0 && Number.isFinite(s.starting_equity) && Number.isFinite(s.ending_quote)) {
        const calcQuote = s.starting_equity + sumQuoteDelta;
        if (Math.abs(calcQuote - s.ending_quote) > EPS_FILL_USD) {
          failures.push(`${summaryRowLabel}: starting_equity + sum(quote_delta) (${calcQuote.toFixed(6)}) != ending_quote (${s.ending_quote})`);
        }
      }
      if (Number.isFinite(s.ending_base) && Math.abs((initialBaseQty + sumBaseDelta) - s.ending_base) > EPS_FILL_BASE) {
        failures.push(`${summaryRowLabel}: initial_base + sum(base_delta) (${(initialBaseQty + sumBaseDelta).toFixed(8)}) != ending_base (${s.ending_base})`);
      }
      if (prevQuoteAfter !== null && Number.isFinite(s.ending_quote) && Math.abs(prevQuoteAfter - s.ending_quote) > EPS_FILL_USD) {
        failures.push(`${summaryRowLabel}: final row quote_balance_after (${prevQuoteAfter}) != ending_quote (${s.ending_quote})`);
      }
      if (prevBaseAfter !== null && Number.isFinite(s.ending_base) && Math.abs(prevBaseAfter - s.ending_base) > EPS_FILL_BASE) {
        failures.push(`${summaryRowLabel}: final row base_balance_after (${prevBaseAfter}) != ending_base (${s.ending_base})`);
      }
      reconciledTag = ", summaryReconciled=exact";
    }
  }

  return {
    format: "fill_audit_log_reconciled",
    filePath,
    rows: records.length,
    summary: `fills=${fillRows}, buys=${buys}, sells=${sells}, fees=$${totalFees.toFixed(6)}, rungChecks=${rungNotionalChecks}/${fillRows}, avgCostChecks=${avgCostChecks}/${sells}${reconciledTag}`,
    failures,
  };
}

function verifyCsvFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const { headers, records } = parseCsv(raw);
  if (headers.length === 0) {
    return {
      format: "empty",
      filePath,
      rows: 0,
      failures: ["CSV file is empty (no header row)"],
    };
  }
  const headerSet = new Set(headers);

  if (headerSet.has("starting_equity_usd") && headerSet.has("ending_equity_usd")) {
    return verifyMarketLabSummaryCsv(filePath, records);
  }
  if (headerSet.has("Base Quantity") && headerSet.has("Quote Notional") && headerSet.has("Fee Amount")) {
    return verifyGenericReconciledTaxCsv(filePath, headers, records);
  }
  if (headerSet.has("price_usd") || headerSet.has("Price (USD)")) {
    return verifyFillLogCsv(filePath, headers, records);
  }
  return {
    format: "unknown",
    filePath,
    rows: records.length,
    failures: [`Unrecognized CSV headers: ${headers.join(", ")}`],
  };
}

function verifyLedgerJson(ledgerPath) {
  const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
  const failures = [];
  let builtCount = 0;
  let totalRuns = 0;

  for (const bot of ledger.bots || []) {
    if (!bot.engineVersionHash || bot.engineVersionHash === "unbuilt-queued") continue;
    builtCount++;
    const runs = Number(bot.runsCompleted);
    const reqRuns = Number(ledger.runsRequiredPerBot || 10000);
    if (!Number.isFinite(runs) || runs < reqRuns) {
      failures.push(`${bot.id}: runsCompleted=${bot.runsCompleted} < required (${reqRuns})`);
    } else {
      totalRuns += runs;
    }
    const disc = Number(bot.mathDiscrepancies);
    if (!Number.isFinite(disc) || disc !== 0) {
      failures.push(`${bot.id}: mathDiscrepancies=${bot.mathDiscrepancies}`);
    }
    for (const inv of bot.invariants || []) {
      const invFail = Number(inv.failures);
      if (inv.status !== "pass" || !Number.isFinite(invFail) || invFail !== 0) {
        failures.push(`${bot.id}/${inv.id}: status=${inv.status}, failures=${inv.failures}`);
      }
    }
  }
  if (builtCount === 0) {
    failures.push("Ledger contains 0 verified built engines");
  }
  return { builtCount, totalRuns, failures };
}

function main() {
  const args = process.argv.slice(2);
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const csvFiles = [];

  if (args.length === 0) {
    const sampleDir = path.join(repoRoot, "math-proofs", "sample-audit-csvs");
    if (fs.existsSync(sampleDir)) {
      for (const f of fs.readdirSync(sampleDir).filter((n) => n.endsWith(".csv")).sort()) {
        csvFiles.push(path.join(sampleDir, f));
      }
    }
    const ledgerPath = path.join(repoRoot, "math-proofs", "bot-verification-ledger.json");
    if (fs.existsSync(ledgerPath)) {
      const lres = verifyLedgerJson(ledgerPath);
      const status = lres.failures.length === 0 ? "PASS" : "FAIL";
      console.log(
        `[${status}] bot-verification-ledger.json — ${lres.builtCount} built engines, ${lres.totalRuns.toLocaleString()} runs, ${lres.failures.length} failures`,
      );
      if (lres.failures.length > 0) {
        for (const f of lres.failures) console.error(`  FAIL: ${f}`);
        process.exitCode = 1;
      }
    }
  } else {
    for (const arg of args) {
      const resolved = path.resolve(arg);
      if (fs.statSync(resolved).isDirectory()) {
        for (const f of fs.readdirSync(resolved).filter((n) => n.endsWith(".csv")).sort()) {
          csvFiles.push(path.join(resolved, f));
        }
      } else {
        csvFiles.push(resolved);
      }
    }
  }

  if (csvFiles.length === 0) {
    console.error("FAIL: No CSV files found to verify (fail-closed). Check repository path or pass explicit CSV path(s).");
    process.exit(1);
  }

  let totalRows = 0;
  let totalFailures = 0;
  for (const file of csvFiles) {
    const res = verifyCsvFile(file);
    totalRows += res.rows;
    totalFailures += res.failures.length;
    const status = res.failures.length === 0 ? "PASS" : "FAIL";
    const extra = res.summary ? ` (${res.summary})` : "";
    console.log(`[${status}] ${path.basename(file)} [${res.format}, ${res.rows} rows]${extra}`);
    for (const f of res.failures) {
      console.error(`  FAIL: ${f}`);
    }
  }

  console.log(
    `\nVERIFICATION COMPLETE: ${csvFiles.length} CSV file(s), ${totalRows} rows audited, ${totalFailures} failure(s).`,
  );
  if (totalFailures > 0 || process.exitCode) {
    process.exit(1);
  }
}

main();
