"""Dividend history incl. declared-but-unpaid rows from Nasdaq's public quote API -> docs/data/dividends.json
Each row keeps its own declaration, ex, record and payable dates; the page assigns cash to the PAYABLE month."""
import json, subprocess, time
from datetime import datetime, date
from pathlib import Path
T = ["MSFT", "AAPL", "PEP", "CSCO", "COST", "AMGN", "TXN", "QCOM", "SBUX", "HON", "CMCSA", "MDLZ"]
OUT = Path(__file__).resolve().parents[1] / "docs" / "data" / "dividends.json"
def iso(s):
    try: return datetime.strptime(s, "%m/%d/%Y").strftime("%Y-%m-%d")
    except (TypeError, ValueError): return None
res = {}
for t in T:
    for attempt in range(4):
      r = json.loads(subprocess.check_output(["curl", "-s", "-m", "25", "-A", "Mozilla/5.0", "-H", "Accept: application/json", f"https://api.nasdaq.com/api/quote/{t}/dividends?assetclass=stocks"]))
      if (r["data"] or {}).get("dividends"): break
      time.sleep(2)
    rows = []
    for x in ((r["data"] or {}).get("dividends") or {}).get("rows") or []:
        if x.get("type") != "Cash" or not x.get("paymentDate") or iso(x["paymentDate"]) is None: continue
        rows.append({"decl": iso(x["declarationDate"]), "ex": iso(x["exOrEffDate"]), "rec": iso(x["recordDate"]), "pay": iso(x["paymentDate"]), "amt": float(x["amount"].replace("$", ""))})
    rows.sort(key=lambda z: z["pay"]); res[t] = rows[-14:]; print(t, len(rows), rows[-1] if rows else None); time.sleep(1.5)
OUT.write_text(json.dumps({"source": "Nasdaq public dividend history API (nasdaq.com)", "fetched": date.today().isoformat(), "tickers": res}, separators=(",", ":")))
