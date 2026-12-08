/* Copy checker for js/content.js.
   Run:  node tools/check-copy.js
   Based on "What Makes Research Writing Sound AI-Generated: A Case Study" (Up for Grabs, Dec 2026),
   the report this site's writing rules come from. A hit is a prompt to reread the sentence, not an
   automatic error: the report is clear that context decides and word lists go stale. */
const fs = require('fs');
const path = require('path');

global.window = {};
require(path.join(__dirname, '..', 'js', 'content.js'));
const P = window.PORTFOLIO;

// Collect every string with the path it lives at, skipping URLs, file paths and keyword lists.
const strings = [];
(function walk(v, at) {
  if (typeof v === 'string') { if (!/^(https?:|assets\/|mailto:)/.test(v) && !/\.keys\[/.test(at)) strings.push([at, v]); return; }
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`));
  else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => walk(x, at ? `${at}.${k}` : k));
})(P, '');

const checks = [
  ['marker word', /\b(delve|delves|underscore[sd]?|showcas\w*|intricate|nuanced|crucial|comprehensive|notably|pivotal|robust|landscape|realm|tapestry|testament|seamless\w*|leverag\w*|elevate|empower\w*|cutting-edge|innovative|passionate|game-chang\w*)\b/i],
  ['stacked connective', /\b(moreover|furthermore|additionally)\b/i],
  ['intensifier', /\b(exactly|precisely|truly|significantly|incredibly|extremely|highly)\b/i],
  ['significance phrase', /(plays? a (vital|key|crucial) role|stands as|the heart of|a testament|pivotal moment)/i],
  ['evaluative adjective', /\b(elegant|remarkable|surprising|stunning|amazing|awesome|beautiful)\b/i],
  ['trailing -ing clause', /, (highlighting|making|ensuring|enabling|allowing|showcasing|providing|demonstrating|reflecting)\b/i],
  ['negative parallelism', /\bnot (just|only) [^.]*\bbut\b/i],
  ['em dash', /—/],
  ['emoji', /\p{Extended_Pictographic}/u],
  ['vague claim', /\b(studies have shown|research suggests|experts agree|more research is needed)\b/i],
];

let hits = 0;
for (const [at, text] of strings) {
  for (const [label, re] of checks) {
    const m = text.match(re);
    if (m) { hits++; console.log(`${label.padEnd(22)} ${at}: "...${text.slice(Math.max(0, m.index - 30), m.index + 40)}..."`); }
  }
}

// Burstiness: sentence-length spread in the About Me bio (the report's "even rhythm" signal).
const sentences = P.bio.join(' ').split(/(?<=[.!?])\s+/).map((x) => x.split(/\s+/).length);
const mean = sentences.reduce((a, b) => a + b, 0) / sentences.length;
const sd = Math.sqrt(sentences.reduce((a, b) => a + (b - mean) ** 2, 0) / sentences.length);
console.log(`\nBio: ${sentences.length} sentences, ${Math.min(...sentences)} to ${Math.max(...sentences)} words, mean ${mean.toFixed(1)}, spread ${sd.toFixed(1)}`);
if (sd < 4) console.log('  Low spread: sentences are all a similar length. Mix in a short one or a long one.');

// Template headings: the same section heading on most projects reads as generated.
const heads = {};
P.projects.forEach((p) => p.sections.forEach((s) => { if (s.h) heads[s.h] = (heads[s.h] || 0) + 1; }));
Object.entries(heads).filter(([, n]) => n > 2).forEach(([h, n]) => { hits++; console.log(`template heading       "${h}" is used on ${n} projects`); });

console.log(hits ? `\n${hits} thing(s) to reread.` : '\nNo flags. Still read it aloud: the report\'s last check is whether you would actually say each sentence.');
