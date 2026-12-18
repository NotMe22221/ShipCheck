// Builds the ShipCheck demo film from one timeline table.
//   node tools/build.mjs
// Writes index.html, compositions/*.html and ../captions.srt.
// Any real screen recording found in assets/footage/ is placed over its slate.
// Edit the table below and re-run; hand edits to generated files are overwritten.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const W = 1920;
const H = 1080;

// Narration lengths as the HyperFrames runtime measures assets/voice/*.mp3.
const VO = {
  '01': 8.94, '02': 6.96, '03': 7.2, '04': 14.16, '05': 9.28,
  '06': 9.6, '07': 8.16, '08': 5.6, '09': 8.32, '10': 9.44,
};

// Each caption chunk is spoken text, in order, split at natural pauses.
const CAPTIONS = {
  '01': ['This claim is about to go into the release notes.', 'Jira says the work behind it is still in review.', 'ShipCheck catches that before anyone publishes it.'],
  '02': ['ShipCheck is a Forge app on a Jira project page.', 'It checks release-note claims against live Jira status.'],
  '03': ['Paste your release notes, one claim per line,', 'with Jira keys in brackets.', 'Then select Check claims.'],
  '04': ['The headline tells you what to hold.', 'Every claim gets one of three labels.', 'Linked work complete means every linked issue', 'is in a Done status.', "Open work means at least one issue isn't done yet,", 'and ShipCheck names it.'],
  '05': ['Needs review covers a claim with no key,', "a key that doesn't exist, or an issue you can't see.", 'Unknown is never counted as done.'],
  '06': ['ShipCheck reads Jira as you, with one read-only scope.', 'A private issue looks exactly like a missing one,', 'so it never reveals that the issue exists.'],
  '07': ['It never says deployed, either.', "Done in Jira isn't the same as released,", 'so ShipCheck reminds you to confirm before you publish.'],
  '08': ['When the work moves, select Refresh statuses,', 'and the claim updates from live Jira data.'],
  '09': ['Finally, copy the draft for human review.', "It's grouped into claims to confirm, claims to hold,", 'and claims that need review.'],
  '10': ['ShipCheck. Built on Forge with UI Kit and the Jira REST API.', 'Read-only, no external services, and no AI inside the app.'],
};

// kind: slate = real-footage slot; card = drawn title or closing card.
const SCENES = [
  { id: 'cold', start: 0, dur: 10.0, vo: '01', voAt: 0.4, kind: 'slate', slot: '01', file: '01-cold-open.mp4', record: 'Close-up: the verdict banner ("Hold … claims: linked work is still open") and the open-work row.' },
  { id: 'title', start: 10.0, dur: 3.4, vo: '02', voAt: 0.6, kind: 'card' },
  { id: 'open', start: 13.4, dur: 5.0, kind: 'slate', slot: '02', file: '02-open-app.mp4', record: 'In your Jira project, click ShipCheck in the sidebar. The empty state and label legend appear.' },
  { id: 'paste', start: 18.4, dur: 8.2, vo: '03', voAt: 0.3, kind: 'slate', slot: '03', file: '03-paste-check.mp4', record: 'Paste your seven claim lines into Release notes, then click Check claims.' },
  { id: 'results', start: 26.6, dur: 15.2, vo: '04', voAt: 0.3, kind: 'slate', slot: '04', file: '04-results.mp4', record: 'Verdict banner, then slowly over the complete row and the open-work row.' },
  { id: 'review', start: 41.8, dur: 10.2, vo: '05', voAt: 0.3, kind: 'slate', slot: '05', file: '05-needs-review.mp4', record: 'The three needs-review rows: no key, missing key, no access.' },
  { id: 'private', start: 52.0, dur: 10.6, vo: '06', voAt: 0.3, kind: 'slate', slot: '06', file: '06-private.mp4', record: 'Close on the two "Not found or no access" rows side by side.' },
  { id: 'released', start: 62.6, dur: 9.2, vo: '07', voAt: 0.3, kind: 'slate', slot: '07', file: '07-not-released.mp4', record: 'The "Done is not released" message.' },
  { id: 'refresh', start: 71.8, dur: 8.2, vo: '08', voAt: 0.3, kind: 'slate', slot: '08', file: '08-refresh.mp4', record: 'Move the in-review issue to Done in another tab, return, click Refresh statuses; the row turns complete.' },
  { id: 'draft', start: 80.0, dur: 9.4, vo: '09', voAt: 0.3, kind: 'slate', slot: '09', file: '09-draft.mp4', record: 'Scroll to "Draft for human review", select all, copy.' },
  { id: 'close', start: 89.4, dur: 12.6, vo: '10', voAt: 0.5, kind: 'card' },
];
const TOTAL = 102.0;

const round = (n) => Math.round(n * 100) / 100;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Voice clips on the root clock.
const voice = SCENES.filter((s) => s.vo).map((s) => ({ n: s.vo, at: round(s.start + s.voAt), dur: VO[s.vo] }));

// Caption timing: spread each line's duration over its chunks by character
// count, with a short lead-in. Estimated, not forced-aligned: check in preview.
const captions = [];
for (const v of voice) {
  const chunks = CAPTIONS[v.n];
  const lead = 0.15;
  const usable = v.dur - lead - 0.1;
  const total = chunks.reduce((a, c) => a + c.length, 0);
  let t = v.at + lead;
  chunks.forEach((text, i) => {
    const d = (usable * text.length) / total;
    captions.push({ id: `cap-${v.n}-${i + 1}`, vo: v.n, i, start: round(t), dur: round(d), text });
    t += d;
  });
}
const capAt = (vo, i) => captions.find((c) => c.vo === vo && c.i === i).start;

// ---------- scene files ----------
function sceneFile(id, style, body, tweens) {
  return `<template>
  <style>
    #root { position: absolute; inset: 0; font-family: Inter, sans-serif; color: #F4F6FB; }
${style}
  </style>
  <div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}">
${body}
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
${tweens}
    window.__timelines["${id}"] = tl;
  </script>
</template>
`;
}

function slateScene(s) {
  const p = s.id;
  const style = `    #${p}-bg { position: absolute; inset: 0; background: #0B1020; }
    #${p}-frame { position: absolute; left: 160px; top: 120px; width: 1600px; height: 840px; border: 3px dashed #3A4664; border-radius: 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; text-align: center; }
    #${p}-tag { font-family: 'JetBrains Mono', monospace; font-size: 34px; letter-spacing: 0.12em; color: #F5A524; }
    #${p}-what { font-size: 46px; font-weight: 700; max-width: 1300px; line-height: 1.25; }
    #${p}-file { font-family: 'JetBrains Mono', monospace; font-size: 30px; color: #8B9BB4; }
    #${p}-warn { font-size: 28px; color: #8B9BB4; }`;
  const body = `    <div id="${p}-bg"></div>
    <div id="${p}-frame" data-hold>
      <div id="${p}-tag">FOOTAGE SLOT ${s.slot} · PLACEHOLDER</div>
      <div id="${p}-what">${esc(s.record)}</div>
      <div id="${p}-file">assets/footage/${s.file}</div>
      <div id="${p}-warn">Replace with a real recording from your dev site before you submit.</div>
    </div>`;
  const tweens = `    tl.fromTo("#${p}-tag", { opacity: 0.6 }, { opacity: 1, duration: 0.3, ease: "power2.out" }, 0);`;
  return sceneFile(p, style, body, tweens);
}

function titleScene() {
  const style = `    #title-bg { position: absolute; inset: 0; background: #0B1020; }
    #title-stack { position: absolute; left: 240px; top: 0; bottom: 0; width: 1440px; display: flex; flex-direction: column; justify-content: center; gap: 28px; }
    #title-mark { display: flex; align-items: center; gap: 28px; }
    #title-tick { width: 96px; height: 96px; border-radius: 22px; background: #3FB27F; display: flex; align-items: center; justify-content: center; font-size: 64px; font-weight: 900; color: #0B1020; }
    #title-name { font-size: 140px; font-weight: 900; letter-spacing: -0.03em; }
    #title-line { font-size: 52px; font-weight: 400; color: #C9D2E3; max-width: 1300px; line-height: 1.25; }
    #title-meta { font-size: 32px; color: #8B9BB4; font-family: 'JetBrains Mono', monospace; }`;
  const body = `    <div id="title-bg"></div>
    <div id="title-stack">
      <div id="title-mark"><div id="title-tick">✓</div><div id="title-name">ShipCheck</div></div>
      <div id="title-line">Check release-note claims against live Jira status, before you publish.</div>
      <div id="title-meta">A Forge app for Jira · read-only</div>
    </div>`;
  const tweens = `    tl.fromTo("#title-mark", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.05);
    tl.fromTo("#title-line", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.2);
    tl.fromTo("#title-meta", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0.6);`;
  return sceneFile('title', style, body, tweens);
}

function closeScene() {
  const facts = [
    ['Forge UI Kit', 'Jira project page'],
    ['Reads as the user', 'api.asUser() · bulkfetch'],
    ['One scope', 'read:jira-work'],
    ['Tested', '60 unit tests'],
  ];
  const style = `    #close-bg { position: absolute; inset: 0; background: #0B1020; }
    #close-stack { position: absolute; left: 240px; top: 0; bottom: 0; width: 1440px; display: flex; flex-direction: column; justify-content: center; gap: 44px; }
    #close-name { font-size: 110px; font-weight: 900; letter-spacing: -0.03em; }
    #close-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 28px; }
    .close-fact { border-top: 4px solid #3FB27F; padding-top: 18px; }
    .close-k { font-size: 34px; font-weight: 700; }
    .close-v { font-size: 28px; color: #8B9BB4; font-family: 'JetBrains Mono', monospace; margin-top: 8px; }
    #close-line { font-size: 40px; color: #C9D2E3; }
    #close-foot { display: flex; justify-content: space-between; font-size: 28px; color: #8B9BB4; font-family: 'JetBrains Mono', monospace; }`;
  const body = `    <div id="close-bg"></div>
    <div id="close-stack" data-hold>
      <div id="close-name">ShipCheck</div>
      <div id="close-grid">
${facts.map(([k, v], i) => `        <div class="close-fact" id="close-f${i + 1}"><div class="close-k">${esc(k)}</div><div class="close-v">${esc(v)}</div></div>`).join('\n')}
      </div>
      <div id="close-line">No external services. No AI inside the app. Never treats Done as deployed.</div>
      <div id="close-foot"><span id="close-repo">github.com/NotMe22221/ShipCheck</span><span id="close-ai">Narration: AI voice (ElevenLabs)</span></div>
    </div>`;
  const tweens = `    tl.fromTo("#close-name", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.1);
${facts.map((_, i) => `    tl.fromTo("#close-f${i + 1}", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, ${round(0.5 + i * 0.25)});`).join('\n')}
    tl.fromTo("#close-line", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" }, 3.9);
    tl.fromTo("#close-foot", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" }, 5.4);`;
  return sceneFile('close', style, body, tweens);
}

// ---------- overlays (over footage, under captions) ----------
const sceneById = Object.fromEntries(SCENES.map((s) => [s.id, s]));
const end = (s) => round(s.start + s.dur - 0.05);
const overlayItems = [
  { id: 'ov-complete', at: capAt('04', 2), until: end(sceneById.results), cls: 'ok', k: 'Linked work complete', v: 'every linked issue is Done' },
  { id: 'ov-open', at: capAt('04', 4), until: end(sceneById.results), cls: 'open', k: 'Open work', v: 'names the issue not done yet' },
  { id: 'ov-review', at: capAt('05', 0), until: end(sceneById.review), cls: 'rev', k: 'Needs review', v: 'no key · missing · no access' },
  { id: 'ov-scope', at: capAt('06', 0), until: end(sceneById.private), cls: 'rev', k: 'Reads as you', v: 'api.asUser() · read:jira-work' },
];
function overlaysScene() {
  const style = `    .ov { position: absolute; right: 120px; width: 620px; padding: 22px 28px; border-radius: 16px; background: rgba(11, 16, 32, 0.88); border-left: 8px solid #8B9BB4; }
    .ov.ok { border-left-color: #3FB27F; }
    .ov.open { border-left-color: #F5A524; }
    .ov-k { font-size: 34px; font-weight: 700; }
    .ov-v { font-size: 28px; color: #C9D2E3; font-family: 'JetBrains Mono', monospace; margin-top: 6px; }`;
  // Stack the two results chips; others sit in the top slot.
  const top = { 'ov-complete': 110, 'ov-open': 250, 'ov-review': 110, 'ov-scope': 110 };
  const body = overlayItems
    .map((o) => `    <div id="${o.id}" class="clip ov ${o.cls}" data-start="${o.at}" data-duration="${round(o.until - o.at)}" style="top: ${top[o.id]}px"><div id="${o.id}-in"><div class="ov-k">${esc(o.k)}</div><div class="ov-v">${esc(o.v)}</div></div></div>`)
    .join('\n');
  const tweens = overlayItems
    .map((o) => `    tl.fromTo("#${o.id}-in", { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.35, ease: "power3.out" }, ${o.at});`)
    .join('\n');
  return sceneFile('overlays', style, body, tweens);
}

// ---------- captions ----------
function captionsScene() {
  const style = `    .cap { position: absolute; left: 0; right: 0; bottom: 130px; display: flex; justify-content: center; }
    .cap-text { max-width: 1400px; padding: 12px 28px; border-radius: 12px; background: rgba(11, 16, 32, 0.72); font-size: 44px; font-weight: 700; line-height: 1.25; text-align: center; }`;
  const body = captions
    .map((c) => `    <div id="${c.id}" class="clip cap" data-start="${c.start}" data-duration="${c.dur}"><span id="${c.id}-t" class="cap-text">${esc(c.text)}</span></div>`)
    .join('\n');
  const tweens = captions
    .map((c) => `    tl.fromTo("#${c.id}-t", { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none" }, ${c.start});`)
    .join('\n');
  return sceneFile('captions', style, body, tweens);
}

// ---------- root ----------
function host(id, start, dur, lane, kind, z) {
  return `      <div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${start}" data-duration="${dur}" data-track-index="${lane}" data-track-kind="${kind}" data-width="${W}" data-height="${H}" style="z-index: ${z}"></div>`;
}

const footage = SCENES.filter((s) => s.kind === 'slate' && existsSync(join(ROOT, 'assets/footage', s.file)));
const missing = SCENES.filter((s) => s.kind === 'slate' && !footage.includes(s));

const index = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <!-- Generated by tools/build.mjs. Edit the table there and re-run. -->
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #0B1020; }
      .footage { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; object-fit: contain; background: #0B1020; z-index: 2; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="${W}" data-height="${H}">
      <!-- Lane 0: scenes (slates and cards) -->
${SCENES.map((s) => host(s.id, s.start, s.dur, 0, 'graphics', 1)).join('\n')}
      <!-- Lane 1: real screen recordings found in assets/footage/ (${footage.length} of ${footage.length + missing.length}) -->
${footage.map((s) => `      <video id="fx-${s.id}" class="clip footage" data-start="${s.start}" data-duration="${s.dur}" data-track-index="1" muted playsinline src="assets/footage/${s.file}"></video>`).join('\n')}
      <!-- Lane 2: label chips over footage -->
${host('overlays', 0, TOTAL, 2, 'graphics', 3)}
      <!-- Lane 3: captions -->
${host('captions', 0, TOTAL, 3, 'captions', 4)}
      <!-- Lane 4: AI narration (ElevenLabs, voice "Andrew - Clear & Trustworthy") -->
${voice.map((v) => `      <audio id="vo${v.n}" class="clip" data-start="${v.at}" data-duration="${v.dur}" data-track-index="4" data-volume="1" src="assets/voice/${v.n}.mp3"></audio>`).join('\n')}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;

// ---------- SRT ----------
const ts = (t) => {
  const ms = Math.round(t * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  return `${h}:${m}:${s},${String(ms % 1000).padStart(3, '0')}`;
};
const srt = captions.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.start + c.dur)}\n${c.text}\n`).join('\n');

mkdirSync(join(ROOT, 'compositions'), { recursive: true });
const write = (p, s) => writeFileSync(join(ROOT, p), s);
for (const s of SCENES) write(`compositions/${s.id}.html`, s.kind === 'slate' ? slateScene(s) : s.id === 'title' ? titleScene() : closeScene());
write('compositions/overlays.html', overlaysScene());
write('compositions/captions.html', captionsScene());
write('index.html', index);
write('../captions.srt', srt);

console.log(`Built ${SCENES.length} scenes, ${captions.length} captions, ${voice.length} voice clips, ${TOTAL}s.`);
console.log(footage.length ? `Footage placed: ${footage.map((s) => s.file).join(', ')}` : 'No footage yet.');
if (missing.length) console.log(`Still placeholders (${missing.length}): ${missing.map((s) => s.file).join(', ')}`);
