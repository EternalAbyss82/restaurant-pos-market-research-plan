// Check that no label in the roadmap image runs outside its box, and save a picture of it.
//
//     node scripts/check_roadmap_svg.js assets/roadmap.svg /tmp/roadmap.png
//
// Needs Node.js with Playwright and its Chromium browser. It is a check for whoever edits
// assets/roadmap.json; nothing else in the repository depends on it.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const svgPath = process.argv[2], png = process.argv[3];
  const svg = fs.readFileSync(svgPath, 'utf8');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 800, height: 360 }, deviceScaleFactor: 1 });
  await page.setContent(`<html><body style="margin:20px;background:#0d1117">${svg}</body></html>`);
  const report = await page.evaluate(() => {
    const out = [];
    const bw = 136, pad = 12;
    document.querySelectorAll('svg g[id^="phase-"]').forEach(g => {
      const rect = g.querySelector('rect');
      const x0 = +rect.getAttribute('x');
      g.querySelectorAll('text').forEach(t => {
        const w = t.getComputedTextLength();
        const room = bw - 2 * pad;
        if (w > room) out.push(`OVERFLOW band text "${t.textContent}" ${w.toFixed(1)} > ${room}`);
      });
    });
    const gates = [...document.querySelectorAll('svg g[id^="gate-"]')];
    gates.forEach(g => g.querySelectorAll('text').forEach(t => {
      const w = t.getComputedTextLength();
      if (w > 138) out.push(`OVERFLOW gate text "${t.textContent}" ${w.toFixed(1)} > 138`);
    }));
    const widths = [...document.querySelectorAll('svg text')].map(t => [t.textContent, +t.getComputedTextLength().toFixed(1)]);
    const top = document.querySelectorAll('svg > text');
    top.forEach(t => { const w = t.getComputedTextLength(); if (24 + w > 736) out.push(`OVERFLOW heading "${t.textContent}" ${w.toFixed(1)}`); });
    return { problems: out, widest: widths.sort((a, b) => b[1] - a[1]).slice(0, 6) };
  });
  console.log(JSON.stringify(report, null, 1));
  await page.screenshot({ path: png });
  await browser.close();
})();
