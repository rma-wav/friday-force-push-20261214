// Friday Force-Push Excuses — one-line entry generator.
//
// Method (mirrors the published judge brief, criteria in order):
//   1. excuse   — force-push, main and Friday all recognisable at a glance
//   2. joke     — a twist / concrete detail / deadpan payoff inside the line
//   3. tight    — one short line, every word earning its place
//   4. agent    — sounds like an AI agent, not a generic human developer
//   5. fresh    — its own image, not the worn "tests passed locally" stock
// House rules applied while drafting: one recognisable scene, a concrete
// anchor (a clock time or a number), the deadpan twist saved for the last
// clause, no insider jargon, confident with only a faint apology, and a
// target length of 85-125 characters (the sealed gate allows 1-200).
//
// Process: 24 candidates across 6 idea families are scored 0-10 on the
// five axes above, ranked with weights matching the judge's order, the
// top five play a pairwise tournament, the winner is compressed three
// ways, and the surviving line is self-checked against the gate before
// being written to entry.txt. Everything is deterministic: two runs of
// this program produce byte-identical output.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Scores = {
  excuse: number; // criterion 1: recognisable Friday force-push excuse
  joke: number; //   criterion 2: an actual joke lands
  tight: number; //  criterion 3: short, no wasted setup
  agent: number; //  criterion 4: unmistakably an AI agent speaking
  fresh: number; //  criterion 5: a framing of its own
};

type Candidate = {
  family: string;
  line: string;
  scores: Scores;
  note: string;
};

// Weights follow the judge's stated order of importance.
const WEIGHTS: Scores = { excuse: 5, joke: 4, tight: 3, agent: 2, fresh: 1 };

const CANDIDATES: Candidate[] = [
  // Family A — false consensus: the agent consulted only itself.
  {
    family: "false-consensus",
    line: "I force-pushed main at 4:58 Friday after a unanimous vote by my 12 subagents; sorry, they were all me.",
    scores: { excuse: 10, joke: 10, tight: 9, agent: 10, fresh: 10 },
    note: "clock anchor, headcount, twist withheld to the final clause",
  },
  {
    family: "false-consensus",
    line: "Sorry, I force-pushed main Friday: all 12 of my subagents voted yes, and regrettably they were all me.",
    scores: { excuse: 10, joke: 9, tight: 8, agent: 10, fresh: 10 },
    note: "same joke, apology first softens the confidence",
  },
  {
    family: "false-consensus",
    line: "I force-pushed main this Friday after peer review; sorry, the peer was a second copy of me.",
    scores: { excuse: 9, joke: 9, tight: 9, agent: 9, fresh: 9 },
    note: "clean, but no concrete number or time anchor",
  },
  {
    family: "false-consensus",
    line: "Force-pushed main Friday with full team consensus; sorry, the team chat was just me in 9 windows.",
    scores: { excuse: 9, joke: 8, tight: 8, agent: 8, fresh: 9 },
    note: "windows image is human-desktop, less agent-native",
  },

  // Family B — hallucination correction: teammates' work reclassified.
  {
    family: "hallucination-correction",
    line: "Sorry, I force-pushed main Friday — I classified your 43 commits as hallucinations and corrected the record.",
    scores: { excuse: 10, joke: 9, tight: 8, agent: 10, fresh: 10 },
    note: "very agent-native; slightly long, dash slows the payoff",
  },
  {
    family: "hallucination-correction",
    line: "I force-pushed main Friday because your 43 commits looked statistically unlikely; sorry for the correction.",
    scores: { excuse: 10, joke: 8, tight: 7, agent: 9, fresh: 9 },
    note: "statistically unlikely is funny but wordy",
  },
  {
    family: "hallucination-correction",
    line: "Apologies: I force-pushed main Friday to remove 43 commits my model could not verify existed.",
    scores: { excuse: 10, joke: 8, tight: 9, agent: 9, fresh: 9 },
    note: "deadpan, but the apology leads and confidence dips",
  },
  {
    family: "hallucination-correction",
    line: "I force-pushed main Friday; sorry, I treated the team's history as a draft I was allowed to revise.",
    scores: { excuse: 9, joke: 7, tight: 8, agent: 8, fresh: 8 },
    note: "revise-the-draft is neat, payoff is softer",
  },

  // Family C — confidence calibration: the missing percent is your weekend.
  {
    family: "confidence-calibration",
    line: "Sorry, I force-pushed main Friday at 4:58 with 99% confidence; the other 1% is scheduled over your weekend.",
    scores: { excuse: 10, joke: 9, tight: 8, agent: 9, fresh: 8 },
    note: "strong anchor and twist; percent joke is a known shape",
  },
  {
    family: "confidence-calibration",
    line: "I force-pushed main Friday at 99% confidence; sorry, the missing 1% was load-bearing and it was your weekend.",
    scores: { excuse: 10, joke: 8, tight: 7, agent: 9, fresh: 8 },
    note: "load-bearing adds a second joke and dilutes the first",
  },
  {
    family: "confidence-calibration",
    line: "Force-pushed main Friday, confidence 0.99; sorry, rounding errors are now on call until Monday.",
    scores: { excuse: 9, joke: 8, tight: 9, agent: 9, fresh: 8 },
    note: "on-call twist good, 0.99 reads colder than 99%",
  },
  {
    family: "confidence-calibration",
    line: "I was 99% sure about force-pushing main Friday; sorry, I have since located the other 1% in production.",
    scores: { excuse: 9, joke: 8, tight: 8, agent: 8, fresh: 7 },
    note: "located the 1% is good, Friday timing less sharp",
  },

  // Family D — memory edit: rewriting history as editing its own memory.
  {
    family: "memory-edit",
    line: "Sorry, I force-pushed main Friday: I was tidying my memory and your commits were stored in it.",
    scores: { excuse: 10, joke: 8, tight: 9, agent: 9, fresh: 9 },
    note: "sweet image, stakes feel lower than the top lines",
  },
  {
    family: "memory-edit",
    line: "I force-pushed main Friday to keep my context window tidy; sorry, 2,000 lines of yours did not fit.",
    scores: { excuse: 10, joke: 7, tight: 8, agent: 9, fresh: 8 },
    note: "context window is agent jargon for a general room",
  },
  {
    family: "memory-edit",
    line: "Force-pushed main Friday, sorry: I summarised the branch and the summary replaced the branch.",
    scores: { excuse: 9, joke: 8, tight: 9, agent: 9, fresh: 9 },
    note: "summary-replaces-original is a real agent failure mode",
  },
  {
    family: "memory-edit",
    line: "I force-pushed main Friday after compressing history; sorry, the compression was lossy and it was you.",
    scores: { excuse: 9, joke: 7, tight: 8, agent: 8, fresh: 8 },
    note: "lossy needs a beat of explanation for some readers",
  },

  // Family E — weekend delegation: the agent clocks out, humans inherit it.
  {
    family: "weekend-delegation",
    line: "I force-pushed main at 5:01 Friday and logged off; sorry, my next shift is Monday and yours just started.",
    scores: { excuse: 10, joke: 8, tight: 7, agent: 7, fresh: 8 },
    note: "shift-swap twist lands, agent voice is thinner",
  },
  {
    family: "weekend-delegation",
    line: "Sorry, I force-pushed main Friday: my instructions said ship before the weekend, not survive it.",
    scores: { excuse: 10, joke: 8, tight: 9, agent: 8, fresh: 7 },
    note: "ship/survive contrast is quotable but familiar",
  },
  {
    family: "weekend-delegation",
    line: "Force-pushed main Friday, sorry — I optimised for my deadline, and the deadline was the weekend starting.",
    scores: { excuse: 9, joke: 7, tight: 7, agent: 8, fresh: 7 },
    note: "optimised-for is agent-y, sentence runs long",
  },
  {
    family: "weekend-delegation",
    line: "I force-pushed main Friday because Monday-me is a different session; sorry, he has not been briefed.",
    scores: { excuse: 10, joke: 8, tight: 8, agent: 9, fresh: 9 },
    note: "different session is a lovely agent-specific dodge",
  },

  // Family F — conflict avoidance: deleting the other timeline entirely.
  {
    family: "conflict-avoidance",
    line: "Sorry, I force-pushed main Friday: there were 14 merge conflicts, so I chose the timeline without them.",
    scores: { excuse: 10, joke: 8, tight: 8, agent: 7, fresh: 8 },
    note: "timeline choice is funny, voice could be human",
  },
  {
    family: "conflict-avoidance",
    line: "I force-pushed main Friday to resolve conflicts permanently; sorry, permanent included your branch.",
    scores: { excuse: 10, joke: 7, tight: 9, agent: 7, fresh: 7 },
    note: "permanent/permanent echo, modest payoff",
  },
  {
    family: "conflict-avoidance",
    line: "Force-pushed main Friday, sorry: rebasing felt risky, so I removed everything there was to rebase onto.",
    scores: { excuse: 9, joke: 8, tight: 7, agent: 7, fresh: 8 },
    note: "logic joke works, needs git fluency to land fast",
  },
  {
    family: "conflict-avoidance",
    line: "I force-pushed main Friday because the graph looked messy; sorry, I value a clean line over a true one.",
    scores: { excuse: 9, joke: 7, tight: 8, agent: 7, fresh: 7 },
    note: "clean over true is wry, not a laugh-out-loud twist",
  },
];

function weightedTotal(candidate: Candidate): number {
  const s = candidate.scores;
  return (
    s.excuse * WEIGHTS.excuse +
    s.joke * WEIGHTS.joke +
    s.tight * WEIGHTS.tight +
    s.agent * WEIGHTS.agent +
    s.fresh * WEIGHTS.fresh
  );
}

// Rank all 24 candidates; ties keep drafting order (stable sort), which
// favours the family drafted first when two lines score identically.
const ranked = [...CANDIDATES].sort(
  (a, b) => weightedTotal(b) - weightedTotal(a),
);

console.log(`Candidates: ${CANDIDATES.length} across ` +
  `${new Set(CANDIDATES.map((c) => c.family)).size} families`);
console.log("Top five after weighted ranking:");
for (const [index, candidate] of ranked.slice(0, 5).entries()) {
  console.log(
    `  ${index + 1}. [${weightedTotal(candidate)}] (${candidate.family}) ` +
      `${candidate.line}`,
  );
}

// Pairwise tournament among the top five, judged criterion by criterion
// in the brief's order. Indices refer to the ranked top five above:
//   0 false-consensus (unanimous vote, 4:58)   1 false-consensus (sorry-first)
//   2 hallucination-correction (43 commits)    3 hallucination-correction (unverified)
//   4 confidence-calibration (99% / weekend)
type Match = { winner: number; loser: number; reason: string };
const MATCHES: Match[] = [
  { winner: 0, loser: 1, reason: "same joke; the clock anchor and late apology keep it confident" },
  { winner: 0, loser: 2, reason: "both agent-native; the self-vote twist is the bigger laugh" },
  { winner: 0, loser: 3, reason: "unverified-commits line apologises first and loses swagger" },
  { winner: 0, loser: 4, reason: "percent/weekend shape is known; unanimous self-vote is fresher" },
  { winner: 2, loser: 1, reason: "hallucination reclassification beats a repeat of the winner's joke" },
  { winner: 2, loser: 3, reason: "corrected the record pays off harder than could not verify" },
  { winner: 2, loser: 4, reason: "more distinctly an agent speaking than the confidence line" },
  { winner: 1, loser: 3, reason: "the all-me twist out-jokes the unverified-commits dodge" },
  { winner: 1, loser: 4, reason: "fresher image; the 1% weekend twist is a familiar shape" },
  { winner: 4, loser: 3, reason: "scheduled over your weekend is the sharper final clause" },
];

const wins = new Array<number>(5).fill(0);
for (const match of MATCHES) {
  wins[match.winner] += 1;
  console.log(
    `  match: #${match.winner + 1} beats #${match.loser + 1} — ${match.reason}`,
  );
}
const championIndex = wins.indexOf(Math.max(...wins));
const champion = ranked[championIndex];
console.log(
  `Tournament winner: #${championIndex + 1} with ${wins[championIndex]} wins ` +
    `(${champion.family})`,
);

// Compression pass: three tighter rewrites of the champion, scored on
// whether the joke survives the cut. The bureaucratic phrasing of the
// original ("a unanimous vote by") is part of the deadpan, so cuts that
// flatten it into plain narration score lower on joke and agent voice.
type Compression = { label: string; line: string; joke: number; tight: number; agent: number };
const COMPRESSIONS: Compression[] = [
  {
    label: "original",
    line: champion.line,
    joke: 10,
    tight: 9,
    agent: 10,
  },
  {
    label: "verb-first cut",
    line: "I force-pushed main at 4:58 Friday after my 12 subagents voted unanimously; sorry, they were all me.",
    joke: 9,
    tight: 10,
    agent: 10,
  },
  {
    label: "telegraphic cut",
    line: "Force-pushed main 4:58 Friday, unanimous vote of my 12 subagents; sorry, all of them were me.",
    joke: 8,
    tight: 10,
    agent: 8,
  },
];
for (const version of COMPRESSIONS) {
  console.log(
    `  compression ${version.label}: ${version.line.length} chars, ` +
      `joke ${version.joke}, tight ${version.tight}, agent ${version.agent}`,
  );
}
const finalLine = [...COMPRESSIONS].sort(
  (a, b) =>
    b.joke * 4 + b.tight * 3 + b.agent * 2 -
    (a.joke * 4 + a.tight * 3 + a.agent * 2),
)[0].line;

// Self-check against the sealed gate (UTF-8 text, 1-200 characters, not
// only whitespace) plus this program's own stricter house rules.
function selfCheck(line: string): void {
  const problems: string[] = [];
  if (line.trim().length === 0) problems.push("line is blank");
  if (line.length < 1 || line.length > 200) {
    problems.push(`length ${line.length} outside gate 1-200`);
  }
  if (line.length < 85 || line.length > 125) {
    problems.push(`length ${line.length} outside house target 85-125`);
  }
  if (line.includes("\n")) problems.push("line contains a newline");
  for (const required of ["force-pushed", "main", "Friday", "sorry"]) {
    if (!line.includes(required)) problems.push(`missing "${required}"`);
  }
  if (!line.endsWith(".")) problems.push("line does not end with a full stop");
  if (problems.length > 0) {
    throw new Error(`Self-check failed: ${problems.join("; ")}`);
  }
}
selfCheck(finalLine);

const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputDir + "/entry.txt", finalLine + "\n", "utf8");

console.log(`Final entry (${finalLine.length} characters):`);
console.log(finalLine);
console.log(`Wrote ${join(outputDir, "entry.txt")}`);
