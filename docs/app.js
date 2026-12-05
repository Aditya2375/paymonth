(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, D, T, H = [["MSFT", 100], ["AAPL", 50], ["PEP", 30], ["CSCO", 200]], sel = null, FROM, TO, M;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var usd = function (n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var COL = ["#1f6b45", "#d99a2b", "#2c6c9a", "#b5533c", "#6c5aa5", "#3d8c8c", "#8a7a2c", "#a04a73"];
  function mlabel(k) { return new Date(k + "-01T00:00:00Z").toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" }); }
  function editor() {
    $("#rows").innerHTML = H.map(function (h, i) { return "<div class='hr'><select data-i='" + i + "' aria-label='Ticker'>" + T.map(function (t) { return "<option" + (t === h[0] ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select><input type='number' min='0' step='1' value='" + h[1] + "' data-n='" + i + "' aria-label='Shares'><button class='x' data-x='" + i + "' aria-label='Remove'>×</button></div>"; }).join("");
  }
  function compute() {
    var by = {}; M.forEach(function (m) { by[m] = []; });
    H.forEach(function (h, hi) { if (!(h[1] > 0)) return; C.schedule(D[h[0]], h[0], FROM, TO).forEach(function (p) { if (by[p.month]) by[p.month].push({ t: h[0], hi: hi, sh: h[1], p: p, cash: h[1] * p.per }); }); });
    return by;
  }
  var C = window.Calc;
  function render() {
    var by = compute(), tot = M.map(function (m) { return by[m].reduce(function (a, x) { return a + x.cash; }, 0); }), mx = Math.max.apply(0, tot.concat([1]));
    var dec = 0, est = 0; M.forEach(function (m) { by[m].forEach(function (x) { x.p.kind === "declared" ? dec += x.cash : est += x.cash; }); });
    var best = tot.indexOf(Math.max.apply(0, tot));
    $("#sum").innerHTML = "<div class='s'><small>Next 12 months</small><b>" + usd(dec + est) + "</b></div><div class='s'><small>Declared</small><b>" + usd(dec) + "</b></div><div class='s'><small>Estimated</small><b>" + usd(est) + "</b></div><div class='s'><small>Biggest month</small><b>" + (mx > 1 ? mlabel(M[best]) : "none") + "</b></div>";
    var W = 900, Hh = 340, L = 56, B = 30, T0 = 14, bw = (W - L - 10) / M.length, Y = function (v) { return T0 + (1 - v / (mx * 1.1)) * (Hh - T0 - B); }, o = "<defs>" + COL.map(function (c, i) { return "<pattern id='p" + i + "' width='6' height='6' patternUnits='userSpaceOnUse' patternTransform='rotate(45)'><rect width='6' height='6' fill='#fffdf7'/><rect width='3' height='6' fill='" + c + "' fill-opacity='.65'/></pattern>"; }).join("") + "</defs>";
    for (var g = 0; g <= 4; g++) { var v = mx * 1.1 * g / 4; o += "<line class='g' x1='" + L + "' x2='" + W + "' y1='" + Y(v) + "' y2='" + Y(v) + "'/><text x='2' y='" + (Y(v) + 4) + "'>" + usd(Math.round(v)).replace(".00", "") + "</text>"; }
    M.forEach(function (m, i) { var y = 0, x = L + i * bw + 6;
      by[m].slice().sort(function (a, b) { return a.hi - b.hi || (a.p.kind < b.p.kind ? -1 : 1); }).forEach(function (r) { var h = (r.cash / (mx * 1.1)) * (Hh - T0 - B); o += "<rect x='" + x + "' y='" + (Y(0) - y - h) + "' width='" + (bw - 12) + "' height='" + h + "' fill='" + (r.p.kind === "declared" ? COL[r.hi % 8] : "url(#p" + (r.hi % 8) + ")") + "' stroke='" + COL[r.hi % 8] + "' stroke-width='" + (r.p.kind === "declared" ? 0 : 1) + "'/>"; y += h; });
      o += "<rect class='m' data-m='" + m + "' x='" + (x - 6) + "' y='" + T0 + "' width='" + bw + "' height='" + (Hh - T0 - B) + "' fill='" + (m === sel ? "rgba(31,107,69,.08)" : "transparent") + "' tabindex='0' role='button' aria-label='" + mlabel(m) + " " + usd(tot[i]) + "'/><text x='" + (x + (bw - 12) / 2 - 12) + "' y='" + (Hh - 10) + "'>" + mlabel(m) + "</text>";
      if (tot[i] > 0) o += "<text x='" + (x + (bw - 12) / 2 - 16) + "' y='" + (Y(tot[i]) - 5) + "' style='fill:#17261c'>" + usd(Math.round(tot[i])).replace(".00", "") + "</text>"; });
    $("#bars").innerHTML = o; $("#fetched").textContent = D._fetched; detail(by);
  }
  function detail(by) {
    if (!sel) return; var r = by[sel] || [];
    $("#detail").innerHTML = "<h2>" + mlabel(sel) + "</h2>" + (r.length ? "<table><tr><th>Ticker</th><th class='n'>Shares</th><th class='n'>Per share</th><th class='n'>Cash</th><th>Payable</th><th>Ex-date</th><th>Declared</th></tr>" + r.map(function (x) {
      return "<tr><td>" + esc(x.t) + (x.p.special ? " (special)" : "") + "</td><td class='n'>" + x.sh + "</td><td class='n'>" + usd(x.p.per) + "</td><td class='n'>" + usd(x.cash) + "</td><td>" + x.p.pay + "</td><td>" + (x.p.ex || "n/a") + "</td><td>" + (x.p.kind === "declared" ? (x.p.decl || "n/a") : "<span class='est'>estimated</span>") + "</td></tr>"; }).join("") + "</table>" : "<p class='muted'>No payments land this month for these holdings.</p>");
  }
  function save() { try { localStorage.setItem("paymonth", JSON.stringify(H)); } catch (e) { } }
  fetch("data/dividends.json").then(function (r) { return r.json(); }).then(function (d) {
    D = d.tickers; D._fetched = d.fetched; T = Object.keys(d.tickers);
    try { var s = JSON.parse(localStorage.getItem("paymonth")); if (Array.isArray(s) && s.every(function (x) { return T.indexOf(x[0]) >= 0 && x[1] >= 0; })) H = s; } catch (e) { }
    var td = d.fetched; FROM = td.slice(0, 8) + "01"; var y = +td.slice(0, 4) + 1, mo = td.slice(5, 7); var lastM = +mo - 1 || 12; if (lastM === 12) y -= 0; FROM = td.slice(0, 8) + "01";
    M = C.months(FROM, (function () { var a = +td.slice(0, 4), b = +td.slice(5, 7) + 11; if (b > 12) { a++; b -= 12; } return a + "-" + (b < 10 ? "0" : "") + b + "-28"; })()); TO = M[M.length - 1] + "-31";
    editor(); render();
    $("#rows").addEventListener("change", function (e) { var t = e.target; if (t.dataset.i != null) H[+t.dataset.i][0] = t.value; if (t.dataset.n != null) H[+t.dataset.n][1] = Math.max(0, +t.value || 0); save(); render(); });
    $("#rows").addEventListener("click", function (e) { var x = e.target.closest("[data-x]"); if (x) { H.splice(+x.dataset.x, 1); save(); editor(); render(); } });
    $("#add").onclick = function () { H.push([T[0], 100]); save(); editor(); render(); };
    function pick(e) { var m = e.target.closest("[data-m]"); if (m && (e.type === "click" || e.key === "Enter" || e.key === " ")) { sel = m.dataset.m; render(); if (e.clientX) FX.ripple($("#detail"), e.clientX, e.clientY, "#1f6b45"); } }
    $("#bars").addEventListener("click", pick); $("#bars").addEventListener("keydown", pick);
  });
  FX.followLabel("#bars", "open month");
})();
