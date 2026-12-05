const assert = require("assert"), fs = require("fs"), C = require("../docs/calc.js");
const D = JSON.parse(fs.readFileSync(__dirname + "/../docs/data/dividends.json")).tickers;
// PDF example: Microsoft declared 10 Jun 2026, $0.91, ex/record 20 Aug, payable 10 Sep. 100 shares = $91 in SEPTEMBER.
const s = C.schedule(D.MSFT, "MSFT", "2026-06-01", "2026-12-31");
const sep = s.filter(x => x.month === "2026-09"), aug = s.filter(x => x.month === "2026-08");
assert.strictEqual(sep.length, 1); assert.strictEqual(Math.round(sep[0].per * 100 * 100) / 100, 91); assert.strictEqual(sep[0].kind, "declared");
assert.strictEqual(aug.length, 0);
// Costco special ($30) must not be projected forward
const c = C.schedule(D.COST, "COST", "2027-01-01", "2027-12-31"); assert(c.every(x => x.per < 5), "special leaked into estimates");
// estimated rows never overlap declared rows
Object.keys(D).forEach(t => { const r = C.schedule(D[t], t, "2026-12-01", "2027-11-30"), dp = r.filter(x => x.kind === "declared").map(x => x.pay), last = dp.sort().pop() || ""; r.filter(x => x.kind === "estimated").forEach(x => assert(x.pay > last, t + " estimate before last declared")); });
console.log("calc ok");
