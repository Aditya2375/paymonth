/* Dividend-by-month maths. Cash goes in the PAYABLE month, never the ex-date or declaration month.
   Declared = a row the company has announced. Estimated = a projection past the last announcement:
   last regular amount, same spacing as recent payments, special dividends ignored. */
(function (root) {
  "use strict";
  function day(s) { return Date.parse(s + "T00:00:00Z") / 864e5; }
  function iso(d) { return new Date(d * 864e5).toISOString().slice(0, 10); }
  function median(a) { var b = a.slice().sort(function (x, y) { return x - y; }), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }
  function regular(rows) { /* drop specials: amount more than 3x the median of the recent rows */
    var med = median(rows.slice(-8).map(function (r) { return r.amt; }));
    return rows.filter(function (r) { return r.amt <= 3 * med; });
  }
  function gapDays(rows) { var r = regular(rows).slice(-7), g = []; for (var i = 1; i < r.length; i++) g.push(day(r[i].pay) - day(r[i - 1].pay)); return g.length ? median(g) : 91; }
  function every(g) { return g <= 45 ? 30.4 : g <= 120 ? 91.3 : g <= 230 ? 182.6 : 365.25; }
  function monthOf(s) { return s.slice(0, 7); }
  /* -> [{month, ticker, per, kind:'declared'|'estimated', pay, ex, decl}] for pay dates within [from, to] */
  function schedule(rows, ticker, from, to) {
    var out = [], reg = regular(rows), last = rows[rows.length - 1];
    rows.forEach(function (r) { if (r.pay >= from && r.pay <= to) out.push({ month: monthOf(r.pay), ticker: ticker, per: r.amt, kind: "declared", pay: r.pay, ex: r.ex, decl: r.decl, special: reg.indexOf(r) < 0 }); });
    var step = every(gapDays(rows)), lr = reg[reg.length - 1], p = day(lr.pay), lastPay = Math.max(day(last.pay), p);
    while (true) { p += step; if (p <= lastPay + step * .5 && p <= lastPay) continue; if (iso(Math.round(p)) > to) break; var d = iso(Math.round(p)); if (d > last.pay && d >= from) out.push({ month: monthOf(d), ticker: ticker, per: lr.amt, kind: "estimated", pay: d }); }
    return out;
  }
  function months(from, to) { var o = [], y = +from.slice(0, 4), m = +from.slice(5, 7), end = to.slice(0, 7); while (true) { var k = y + "-" + (m < 10 ? "0" : "") + m; o.push(k); if (k >= end) break; m++; if (m > 12) { m = 1; y++; } } return o; }
  var api = { schedule: schedule, months: months, regular: regular, gapDays: gapDays, every: every };
  if (typeof module !== "undefined") module.exports = api; else root.Calc = api;
})(typeof window !== "undefined" ? window : this);
