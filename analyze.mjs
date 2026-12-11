#!/usr/bin/env node
/**
 * LT Companion — pilot analysis
 *
 * Reads every result file in ./pilot/ and prints a descriptive report.
 * No statistics beyond counts and differences: at N = 2–5 a significance
 * test would be theatre, and the evaluation plan says so.
 *
 *   node analyze.mjs              # read ./pilot/
 *   node analyze.mjs --dir path   # read somewhere else
 *   node analyze.mjs --json       # machine-readable, for a chart later
 *
 * Accepts two kinds of file, told apart by their shape:
 *
 *   QUIZ      { participant, phase: "pre"|"post", items: [...] }
 *   LESSON    { participant, log: [ { id, quality, latencyMs, outcome,
 *                                     speed, phase, at } ] }
 *
 * Lesson files only exist if the logging patch is in. Missing ones are
 * reported, not fatal.
 */

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const DIR = args.includes("--dir") ? args[args.indexOf("--dir") + 1] : "pilot";
const AS_JSON = args.includes("--json");

const CATEGORIES = ["transfer", "trained", "control"];

// ── Load ──────────────────────────────────────────────────────────────
if (!fs.existsSync(DIR)) {
  console.error(`No ${DIR}/ directory. Put the exported .json files there.`);
  process.exit(1);
}

const quizzes = [];
const lessons = [];
const skipped = [];

for (const name of fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).sort()) {
  const full = path.join(DIR, name);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(full, "utf8"));
  } catch (e) {
    skipped.push([name, "not valid JSON — did a paste get truncated?"]);
    continue;
  }
  if (Array.isArray(data.items) && (data.phase === "pre" || data.phase === "post")) {
    quizzes.push({ file: name, ...data });
  } else if (Array.isArray(data.log)) {
    lessons.push({ file: name, ...data });
  } else {
    skipped.push([name, "shape not recognised (no items[]+phase, no log[])"]);
  }
}

// ── Helpers ───────────────────────────────────────────────────────────
const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);
const signed = (n) => (n > 0 ? `+${n}` : String(n));

// soundCorrect is the headline measure: the lesson is audio and never
// teaches Spanish orthography, so spelling-exact scoring would penalise
// something that was never taught.
const isRight = (it) => it.soundCorrect === true;

function byCategory(items) {
  const out = {};
  for (const c of CATEGORIES) {
    const sub = items.filter((i) => i.type === c);
    out[c] = {
      n: sub.length,
      right: sub.filter(isRight).length,
      spelled: sub.filter((i) => i.correct).length,
      accented: sub.filter((i) => i.accentCorrect).length,
    };
  }
  return out;
}

function medianLatency(items) {
  const v = items
    .map((i) => i.latencyMs)
    .filter((x) => typeof x === "number" && x > 0)
    .sort((a, b) => a - b);
  if (!v.length) return null;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : Math.round((v[m - 1] + v[m]) / 2);
}

// ── Pair pre with post ────────────────────────────────────────────────
const participants = [...new Set(quizzes.map((q) => q.participant))].sort();
const paired = [];

for (const p of participants) {
  const pre = quizzes.find((q) => q.participant === p && q.phase === "pre");
  const post = quizzes.find((q) => q.participant === p && q.phase === "post");
  paired.push({ participant: p, pre, post });
}

// ── Report ────────────────────────────────────────────────────────────
const report = { participants: [], pooled: null, warnings: [] };
const say = (s = "") => { if (!AS_JSON) console.log(s); };

say("═".repeat(66));
say("LT COMPANION — PILOT ANALYSIS");
say("═".repeat(66));
say();
say(`Files read: ${quizzes.length} quiz, ${lessons.length} lesson log`);
if (skipped.length) {
  say();
  say("SKIPPED:");
  for (const [f, why] of skipped) say(`  ${f} — ${why}`);
  report.warnings.push(...skipped.map(([f, w]) => `${f}: ${w}`));
}

say();
say("INVENTORY");
say("─".repeat(66));
for (const row of paired) {
  const bits = [];
  if (!row.pre) bits.push("NO PRE");
  if (!row.post) bits.push("no post yet");
  const hasLog = lessons.some((l) => l.participant === row.participant);
  if (!hasLog) bits.push("no lesson log");
  say(`  ${row.participant.padEnd(8)} ${bits.length ? bits.join(" · ") : "complete"}`);
  if (!row.pre && row.post) {
    report.warnings.push(
      `${row.participant}: post without pre — unusable for gain, usable for item-level`
    );
  }
}

// ── Per participant ───────────────────────────────────────────────────
for (const row of paired) {
  if (!row.pre || !row.post) continue;

  const a = byCategory(row.pre.items);
  const b = byCategory(row.post.items);

  say();
  say("─".repeat(66));
  say(`${row.participant}`);
  say("─".repeat(66));
  say("  category    n    pre   post   gain");
  for (const c of CATEGORIES) {
    const gain = b[c].right - a[c].right;
    say(
      `  ${c.padEnd(10)} ${String(a[c].n).padStart(2)}   ` +
      `${String(a[c].right).padStart(3)}    ${String(b[c].right).padStart(3)}   ` +
      `${signed(gain).padStart(5)}`
    );
  }

  // The headline. Control items follow patterns the lesson never teaches,
  // so any gain on them estimates the retest artifact. Subtracting it from
  // the transfer gain is what isolates the lesson's contribution — this is
  // why identical pre/post forms are defensible.
  const transferGain = b.transfer.right - a.transfer.right;
  const controlGain = b.control.right - a.control.right;
  const trainedGain = b.trained.right - a.trained.right;
  const adjusted = transferGain - controlGain;

  say();
  say(`  transfer gain ${signed(transferGain)}  −  control gain ${signed(controlGain)}` +
      `  =  ${signed(adjusted)} adjusted`);
  say(`  trained gain ${signed(trainedGain)} vs transfer gain ${signed(transferGain)}`);
  say(`  ${readGeneralisation(trainedGain, transferGain, controlGain)}`);

  const latPre = medianLatency(row.pre.items);
  const latPost = medianLatency(row.post.items);
  if (latPre && latPost) {
    say();
    say(`  median response  ${(latPre / 1000).toFixed(1)}s → ${(latPost / 1000).toFixed(1)}s` +
        `   (includes typing time — not comparable with lesson latency)`);
  }

  // Item-level matters more than aggregates at this N.
  const flipped = [];
  for (const post of row.post.items) {
    const pre = row.pre.items.find((i) => i.id === post.id);
    if (!pre) continue;
    if (!isRight(pre) && isRight(post)) flipped.push(["gained", post]);
    if (isRight(pre) && !isRight(post)) flipped.push(["LOST  ", post]);
  }
  if (flipped.length) {
    say();
    say("  item changes");
    for (const [dir, it] of flipped) {
      say(`    ${dir}  ${it.type.padEnd(8)} ${it.prompt} → ${it.expected}`);
    }
  } else {
    say();
    say("  no item changed between pre and post");
  }

  report.participants.push({
    participant: row.participant,
    pre: a, post: b,
    transferGain, trainedGain, controlGain, adjusted,
    latencyPreMs: latPre, latencyPostMs: latPost,
    flipped: flipped.map(([d, i]) => ({ dir: d.trim(), id: i.id, type: i.type })),
  });
}

function readGeneralisation(trained, transfer, control) {
  if (transfer <= control && trained <= control) return "→ no movement beyond retest artifact";
  if (trained > 0 && transfer <= control) return "→ looks like memorisation, not generalisation";
  if (transfer > control && trained > 0) return "→ consistent with generalisation";
  if (transfer > control) return "→ transfer moved without trained items — check item difficulty";
  return "→ mixed";
}

// ── Pooled ────────────────────────────────────────────────────────────
const complete = report.participants;
if (complete.length >= 2) {
  const sum = (k) => complete.reduce((s, p) => s + p[k], 0);
  say();
  say("═".repeat(66));
  say(`POOLED — ${complete.length} complete pairs`);
  say("═".repeat(66));
  say(`  transfer  ${signed(sum("transferGain"))}`);
  say(`  trained   ${signed(sum("trainedGain"))}`);
  say(`  control   ${signed(sum("controlGain"))}`);
  say(`  adjusted  ${signed(sum("adjusted"))}   (transfer − control)`);
  say();
  say("  Descriptive only. No significance test is reported: at this N it");
  say("  would be misleading, and the evaluation plan commits to treating");
  say("  the pilot as formative rather than confirmatory.");
  report.pooled = {
    n: complete.length,
    transferGain: sum("transferGain"),
    trainedGain: sum("trainedGain"),
    controlGain: sum("controlGain"),
    adjusted: sum("adjusted"),
  };
}

// ── Lesson logs, if the patch is in ───────────────────────────────────
if (lessons.length) {
  say();
  say("═".repeat(66));
  say("LESSON LOGS");
  say("═".repeat(66));
  for (const l of lessons) {
    const rated = l.log.filter((r) => typeof r.latencyMs === "number");
    const timeouts = l.log.filter((r) => r.outcome === "no_attempt" || r.outcome === "no_report");
    const lesson = rated.filter((r) => r.phase !== "review");
    const review = rated.filter((r) => r.phase === "review");
    say();
    say(`  ${l.participant}  ${l.log.length} results` +
        `   timeouts ${timeouts.length} (${pct(timeouts.length, l.log.length)}%)`);
    if (lesson.length) say(`    lesson median  ${(medianOf(lesson) / 1000).toFixed(1)}s  (n=${lesson.length})`);
    if (review.length) say(`    review median  ${(medianOf(review) / 1000).toFixed(1)}s  (n=${review.length})`);
    say(`    timeout rate is itself a finding: it measures whether hands-free use works.`);
  }
} else {
  say();
  say("No lesson logs found. Lesson latency and timeout rate are the");
  say("evaluation's primary signals — if the logging patch isn't in yet,");
  say("quiz data is all there is.");
  report.warnings.push("no lesson logs present");
}

function medianOf(rows) {
  const v = rows.map((r) => r.latencyMs).sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : Math.round((v[m - 1] + v[m]) / 2);
}

if (AS_JSON) console.log(JSON.stringify(report, null, 2));
say();
