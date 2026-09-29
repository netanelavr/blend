#!/usr/bin/env python3
"""SYNTHETIC FIXTURE GENERATOR — NOT REAL CHART DATA. Phase 2 UI only."""
from __future__ import annotations
import json, random
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "fixtures"
WEEKS_DIR = OUT / "weeks"
RNG = random.Random(42)
SOURCES = ("spotify", "shazam", "apple")
CHART_SIZE, PENALTY_RANK, TOP_N = 100, 101, 50
YEAR, WEEK_NUMS = 2026, list(range(33, 41))

CATALOG = [
    {"id":"syn-001","title":"מילים יפות","artist":"אודיה"},
    {"id":"syn-002","title":"אחד יפה","artist":"עומר אדם"},
    {"id":"syn-003","title":"עוד דקה","artist":"נועה קירל"},
    {"id":"syn-004","title":"בואי נלך","artist":"נס"},
    {"id":"syn-005","title":"רק את","artist":"עדן חסון"},
    {"id":"syn-006","title":"לילה של כוכבים","artist":"אושר כהן"},
    {"id":"syn-007","title":"בסוף היום","artist":"סטטיק ובן אל"},
    {"id":"syn-008","title":"BIRDS OF A FEATHER","artist":"Billie Eilish"},
    {"id":"syn-009","title":"שיר לשלום","artist":"אריק איינשטיין"},
    {"id":"syn-010","title":"Die With A Smile","artist":"Lady Gaga & Bruno Mars"},
    {"id":"syn-011","title":"תן לי סימן","artist":"עידן רייכל"},
    {"id":"syn-012","title":"APT.","artist":"ROSÉ & Bruno Mars"},
    {"id":"syn-013","title":"כוכבים","artist":"יוסי בנאי"},
    {"id":"syn-014","title":"Beautiful Things","artist":"Benson Boone"},
    {"id":"syn-015","title":"מה שנשאר","artist":"איתי לוי"},
    {"id":"syn-016","title":"Espresso","artist":"Sabrina Carpenter"},
    {"id":"syn-017","title":"הכל לטובה","artist":"שלמה ארצי"},
    {"id":"syn-018","title":"Good Luck, Babe!","artist":"Chappell Roan"},
    {"id":"syn-019","title":"בין הבניינים","artist":"טונה"},
    {"id":"syn-020","title":"Lose Control","artist":"Teddy Swims"},
    {"id":"syn-021","title":"רק בישראל","artist":"אייל גולן"},
    {"id":"syn-022","title":"Messy","artist":"Lola Young"},
    {"id":"syn-023","title":"אור גדול","artist":"מרגי"},
    {"id":"syn-024","title":"Ordinary","artist":"Alex Warren"},
    {"id":"syn-025","title":"חלומות בהקיץ","artist":"אגם בוחבוט"},
    {"id":"syn-026","title":"Luther","artist":"Kendrick Lamar & SZA"},
    {"id":"syn-027","title":"אל תלך","artist":"אנה זק"},
    {"id":"syn-028","title":"That's So True","artist":"Gracie Abrams"},
    {"id":"syn-029","title":"פעם בחיים","artist":"רן דנקר"},
    {"id":"syn-030","title":"TIMBER","artist":"Pitbull"},
    {"id":"syn-031","title":"ים של דמעות","artist":"שרית חדד"},
    {"id":"syn-032","title":"Pink Pony Club","artist":"Chappell Roan"},
    {"id":"syn-033","title":"לא עוזב","artist":"נסרין קדרי"},
    {"id":"syn-034","title":"Taste","artist":"Sabrina Carpenter"},
    {"id":"syn-035","title":"הביתה","artist":"יובל דיין"},
    {"id":"syn-036","title":"Night Changes","artist":"One Direction"},
    {"id":"syn-037","title":"סוף העולם","artist":"עידן עמדי"},
    {"id":"syn-038","title":"Stargazing","artist":"Myles Smith"},
    {"id":"syn-039","title":"חברים","artist":"הפרויקט של רביבו"},
    {"id":"syn-040","title":"Who","artist":"Jimin"},
    {"id":"syn-041","title":"רגעים","artist":"עפרה חזה"},
    {"id":"syn-042","title":"Creepin'","artist":"Metro Boomin"},
    {"id":"syn-043","title":"בוקר טוב עולם","artist":"אסף אמדורסקי"},
    {"id":"syn-044","title":"End of Beginning","artist":"Djo"},
    {"id":"syn-045","title":"משהו חדש","artist":"נועה קירל"},
    {"id":"syn-046","title":"I Had Some Help","artist":"Post Malone"},
    {"id":"syn-047","title":"צללים","artist":"איתי זבולון"},
    {"id":"syn-048","title":"Too Sweet","artist":"Hozier"},
    {"id":"syn-049","title":"השיר שלך","artist":"גידי גוב"},
    {"id":"syn-050","title":"A Bar Song (Tipsy)","artist":"Shaboozey"},
    {"id":"syn-051","title":"נדנדה","artist":"נונו"},
    {"id":"syn-052","title":"Please Please Please","artist":"Sabrina Carpenter"},
    {"id":"syn-053","title":"כמו פעם","artist":"עומר אדם"},
    {"id":"syn-054","title":"Sailor Song","artist":"Gigi Perez"},
    {"id":"syn-055","title":"זמן אמת","artist":"סטטיק"},
    {"id":"syn-056","title":"Not Like Us","artist":"Kendrick Lamar"},
    {"id":"syn-057","title":"שקיעה","artist":"עדן בן זקן"},
    {"id":"syn-058","title":"HOT TO GO!","artist":"Chappell Roan"},
    {"id":"syn-059","title":"בלעדייך","artist":"אייל גולן"},
    {"id":"syn-060","title":"Fortnight","artist":"Taylor Swift"},
    {"id":"syn-061","title":"גלים","artist":"מרגי"},
    {"id":"syn-062","title":"WILDFLOWER","artist":"Billie Eilish"},
    {"id":"syn-063","title":"סיפור אהבה","artist":"אגם בוחבוט"},
    {"id":"syn-064","title":"TV Off","artist":"Kendrick Lamar"},
    {"id":"syn-065","title":"ניצוצות","artist":"טונה"},
    {"id":"syn-066","title":"Sports Car","artist":"Tate McRae"},
    {"id":"syn-067","title":"פתאום","artist":"אנה זק"},
    {"id":"syn-068","title":"Anxiety","artist":"Doechii"},
    {"id":"syn-069","title":"דרך ארוכה","artist":"עידן רייכל"},
    {"id":"syn-070","title":"Abracadabra","artist":"Lady Gaga"},
]
BY_ID = {s["id"]: s for s in CATALOG}

# Target blended ranks (None = absent). W40 matches design mock.
ARCS: dict[str, list[float | None]] = {
    "syn-001": [2,1,1,1,2,1,1,1],
    "syn-002": [1,2,3,2,1,3,2,2],
    "syn-003": [4,3,2,4,3,2,3,3],
    "syn-004": [None,None,42,35,28,22,22,4],  # jumper; W39@22 → W40@4 = +18
    "syn-005": [5,6,5,5,6,5,5,5],
    "syn-006": [None,None,None,None,None,None,None,6],  # new W40
    "syn-007": [7,8,7,6,7,8,7,7],
    "syn-008": [6,5,6,7,8,7,6,8],
    "syn-009": [11,10,12,11,10,9,10,9],
    "syn-010": [9,9,8,9,9,10,9,10],
    "syn-011": [14,15,14,13,15,14,13,14],
    "syn-012": [13,12,13,14,12,13,14,12],
    "syn-015": [8,9,10,12,15,18,20,19],
    "syn-031": [10,11,13,16,20,24,28,27],
    "syn-017": [16,16,15,15,14,16,15,16],
    "syn-021": [18,17,18,17,16,17,16,17],
    "syn-061": [None,None,None,None,None,45,30,22],
    "syn-063": [None,None,None,None,None,None,40,25],
    "syn-066": [None,None,None,None,None,None,None,33],
    "syn-068": [None,None,None,None,None,None,None,41],
}

W40_SRC = {
    "syn-001": {"spotify":1,"shazam":2,"apple":1},
    "syn-002": {"spotify":3,"shazam":1,"apple":4},
    "syn-003": {"spotify":2,"shazam":4,"apple":3},
    "syn-004": {"spotify":8,"shazam":3,"apple":5},
    "syn-005": {"spotify":5,"shazam":6,"apple":6},
    "syn-006": {"spotify":6,"shazam":7,"apple":8},
    "syn-007": {"spotify":7,"shazam":8,"apple":7},
    "syn-008": {"spotify":10,"shazam":11,"apple":9},
    "syn-009": {"spotify":12,"shazam":9,"apple":14},
    "syn-010": {"spotify":11,"shazam":13,"apple":12},
}

def monday(y,w): return date.fromisocalendar(y,w,1)
def norm(r): return (PENALTY_RANK if r is None else r)/CHART_SIZE
def blend(ranks): return sum(norm(ranks.get(s)) for s in SOURCES)/len(SOURCES)

def order_for_week(wi: int) -> list[str]:
    slots: dict[int,str] = {}
    reserved=set()
    for sid, series in ARCS.items():
        t = series[wi]
        if t is None: continue
        pos=int(round(t))
        for d in range(0,25):
            cands=[pos] if d==0 else [pos-d,pos+d]
            for c in cands:
                if 1<=c<=70 and c not in slots:
                    slots[c]=sid; reserved.add(sid); break
            if sid in reserved: break
    fillers=[s["id"] for s in CATALOG if s["id"] not in reserved]
    ordered=[]
    for pos in range(1,81):
        if pos in slots: ordered.append(slots[pos])
        elif fillers: ordered.append(fillers.pop(0))
    return ordered

def approx_src(rank: int) -> dict:
    return {
        "spotify": min(100, rank + (0 if rank%3 else 1)),
        "shazam": min(100, rank + (1 if rank%2 else 0)),
        "apple": min(100, rank + (2 if rank%4==0 else 0)),
    }

def main():
    WEEKS_DIR.mkdir(parents=True, exist_ok=True)
    history={s["id"]:[] for s in CATALOG}
    all_weeks=[]
    for wi, wn in enumerate(WEEK_NUMS):
        mon=monday(YEAR,wn)
        ordered=order_for_week(wi)[:TOP_N]
        # For W39 force syn-004 at 22
        if wn==39 and "syn-004" in ordered:
            ordered=[x for x in ordered if x!="syn-004"]
            ordered.insert(21,"syn-004")
            ordered=ordered[:TOP_N]
        if wn==40:
            top=["syn-001","syn-002","syn-003","syn-004","syn-005","syn-006","syn-007","syn-008","syn-009","syn-010"]
            rest=[x for x in ordered if x not in top]
            ordered=(top+rest)[:TOP_N]
        prev={r["song_id"]:r["rank"] for r in all_weeks[-1]["chart"]} if all_weeks else {}
        rows=[]
        for i,sid in enumerate(ordered,1):
            meta=BY_ID[sid]
            src = W40_SRC[sid] if (wn==40 and sid in W40_SRC) else approx_src(i)
            # skip absent arcs
            if sid in ARCS and ARCS[sid][wi] is None and wn!=40:
                continue
            hist=history[sid]+[i]
            prev_r=prev.get(sid)
            rows.append({
                "rank":i,"song_id":sid,"title":meta["title"],"artist":meta["artist"],
                "blended_score":round(blend(src),6),"source_ranks":src,
                "movement": None if prev_r is None else prev_r-i,
                "is_new": prev_r is None,
                "weeks_on_chart": sum(1 for x in hist if x is not None),
                "rank_history": hist[-12:],
                "_synthetic": True,
            })
        # update history for all catalog
        present={r["song_id"]:r["rank"] for r in rows}
        for sid in history:
            history[sid].append(present.get(sid))
        for r in rows:
            r["weeks_on_chart"]=sum(1 for x in history[r["song_id"]] if x is not None)
            r["rank_history"]=history[r["song_id"]][-12:]
        week={
            "_synthetic":True,
            "_label":"SYNTHETIC FIXTURE — NOT REAL CHART DATA. Do not ship after Gate 1.",
            "week":wn,"year":YEAR,"week_label":f"שבוע {wn}",
            "chart_date":mon.isoformat(),
            "chart_date_display":f"{mon.day}.{mon.month}.{mon.year}",
            "sources":list(SOURCES),
            "blend":{"formula":"avg_normalized_ranks","chart_size":CHART_SIZE,"penalty_rank":PENALTY_RANK,"top_n":TOP_N},
            "chart":rows,
        }
        all_weeks.append(week)
        (WEEKS_DIR/f"{YEAR}-W{wn:02d}.json").write_text(json.dumps(week,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
        print("wrote", wn, "hero-ish", [(r["title"], r.get("movement")) for r in rows if (r.get("movement") or 0)>=15 or r.get("is_new")])

    latest=all_weeks[-1]
    chart=latest["chart"]
    newcomers=[r for r in chart if r.get("is_new")][:8]
    droppers=sorted([r for r in chart if isinstance(r.get("movement"),int) and r["movement"]<0], key=lambda r:r["movement"])[:8]
    long_runners=sorted(chart, key=lambda r:(-r["weeks_on_chart"], r["rank"]))[:8]
    hero=next(r for r in chart if r["song_id"]=="syn-004")
    songs_index=[]
    for s in CATALOG:
        h=history[s["id"]]
        if not any(x is not None for x in h): continue
        apps=[{"year":YEAR,"week":WEEK_NUMS[i],"chart_date":monday(YEAR,WEEK_NUMS[i]).isoformat(),"rank":h[i]}
              for i in range(len(WEEK_NUMS)) if h[i] is not None]
        songs_index.append({
            "song_id":s["id"],"title":s["title"],"artist":s["artist"],
            "weeks_on_chart":len(apps),"peak_rank":min(a["rank"] for a in apps),
            "latest_rank":next((x for x in reversed(h) if x is not None),None),
            "rank_history":h[-12:],"appearances":apps,"_synthetic":True,
        })
    manifest={
        "_synthetic":True,"_label":"SYNTHETIC FIXTURE MANIFEST — NOT REAL CHART DATA",
        "generated_at":"2026-09-29T22:00:00+03:00",
        "purpose":"Phase 2 UI development only. Swap for SQLite after Gate 1.",
        "gate":"FIXTURES_ONLY",
        "weeks":[{"year":w["year"],"week":w["week"],"chart_date":w["chart_date"],"file":f"weeks/{w['year']}-W{w['week']:02d}.json"} for w in all_weeks],
        "latest":{"year":latest["year"],"week":latest["week"],"chart_date":latest["chart_date"],
                  "file":f"weeks/{latest['year']}-W{latest['week']:02d}.json","hero_song_id":hero["song_id"]},
        "blend_formula":{
            "name":"avg_normalized_ranks",
            "description":"score=rank/CHART_SIZE if present else PENALTY_RANK/CHART_SIZE; blend=mean(spotify,shazam,apple); sort asc; top 50.",
            "chart_size":CHART_SIZE,"penalty_rank":PENALTY_RANK,"sources":list(SOURCES),"weights":"equal",
        },
    }
    page_bundle={"_synthetic":True,"_label":"SYNTHETIC PAGE BUNDLE — NOT REAL CHART DATA. Never ship as production.",
                 "manifest":manifest,"latest_week":latest,"hero":hero,
                 "sections":{"newcomers":newcomers,"droppers":droppers,"long_runners":long_runners},
                 "songs_index":songs_index}
    (OUT/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    (OUT/"page-bundle.json").write_text(json.dumps(page_bundle,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    (OUT/"songs-index.json").write_text(json.dumps({"_synthetic":True,"_label":"SYNTHETIC","songs":songs_index},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    (OUT/"README.md").write_text("""# SYNTHETIC FIXTURES — NOT REAL CHART DATA\n\n> **GATE: FIXTURES_ONLY.** Phase 2 UI only. Never ship after Gate 1 SQLite swap.\n\nEvery JSON has `\"_synthetic\": true`. Lives under `fixtures/` (not `data/`).\n\n| Path | Role |\n|------|------|\n| `manifest.json` | Week list + blend metadata |\n| `page-bundle.json` | What the page loads |\n| `songs-index.json` | Search history |\n| `weeks/YYYY-Www.json` | Per-week top-50 |\n\n```bash\npython3 scripts/generate_synthetic_fixtures.py\n```\n\nAfter Gate 1: swap `web/src/data/source.ts` to SQLite. Do not rename fixtures into `data/`.\n""",encoding="utf-8")
    print("HERO", hero["title"], hero["rank"], hero.get("movement"))
    print("NEW", [(n["rank"], n["title"]) for n in newcomers])

if __name__ == "__main__":
    main()
