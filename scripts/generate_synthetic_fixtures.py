#!/usr/bin/env python3
"""SYNTHETIC FIXTURE GENERATOR — NOT REAL CHART DATA. Phase 2 UI only.

Multi-country bundles under fixtures/countries/{CODE}/.
Sources: apple, shazam, kworb (equal-weight blend).
Gate: FIXTURES_ONLY.
"""
from __future__ import annotations
import json, random, shutil
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "fixtures"
COUNTRIES_DIR = OUT / "countries"
SOURCES = ("apple", "shazam", "kworb")
CHART_SIZE, PENALTY_RANK, TOP_N = 100, 101, 50
YEAR, WEEK_NUMS = 2026, list(range(33, 41))
VELOCITY_WINDOW = 4

# Territory codes with full synthetic bundles (demo switching).
FIXTURE_COUNTRIES = ("IL", "US", "GB")

CATALOG_IL = [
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

CATALOG_US = [
    {"id":"us-001","title":"Die With A Smile","artist":"Lady Gaga & Bruno Mars"},
    {"id":"us-002","title":"Ordinary","artist":"Alex Warren"},
    {"id":"us-003","title":"APT.","artist":"ROSÉ & Bruno Mars"},
    {"id":"us-004","title":"Luther","artist":"Kendrick Lamar & SZA"},
    {"id":"us-005","title":"BIRDS OF A FEATHER","artist":"Billie Eilish"},
    {"id":"us-006","title":"Messy","artist":"Lola Young"},
    {"id":"us-007","title":"That's So True","artist":"Gracie Abrams"},
    {"id":"us-008","title":"Espresso","artist":"Sabrina Carpenter"},
    {"id":"us-009","title":"A Bar Song (Tipsy)","artist":"Shaboozey"},
    {"id":"us-010","title":"Good Luck, Babe!","artist":"Chappell Roan"},
    {"id":"us-011","title":"Beautiful Things","artist":"Benson Boone"},
    {"id":"us-012","title":"Lose Control","artist":"Teddy Swims"},
    {"id":"us-013","title":"Taste","artist":"Sabrina Carpenter"},
    {"id":"us-014","title":"Who","artist":"Jimin"},
    {"id":"us-015","title":"Too Sweet","artist":"Hozier"},
    {"id":"us-016","title":"Not Like Us","artist":"Kendrick Lamar"},
    {"id":"us-017","title":"Please Please Please","artist":"Sabrina Carpenter"},
    {"id":"us-018","title":"Sailor Song","artist":"Gigi Perez"},
    {"id":"us-019","title":"WILDFLOWER","artist":"Billie Eilish"},
    {"id":"us-020","title":"Fortnight","artist":"Taylor Swift"},
    {"id":"us-021","title":"Stargazing","artist":"Myles Smith"},
    {"id":"us-022","title":"Pink Pony Club","artist":"Chappell Roan"},
    {"id":"us-023","title":"HOT TO GO!","artist":"Chappell Roan"},
    {"id":"us-024","title":"Anxiety","artist":"Doechii"},
    {"id":"us-025","title":"Sports Car","artist":"Tate McRae"},
    {"id":"us-026","title":"TV Off","artist":"Kendrick Lamar"},
    {"id":"us-027","title":"Abracadabra","artist":"Lady Gaga"},
    {"id":"us-028","title":"I Had Some Help","artist":"Post Malone"},
    {"id":"us-029","title":"End of Beginning","artist":"Djo"},
    {"id":"us-030","title":"Creepin'","artist":"Metro Boomin"},
    {"id":"us-031","title":"Night Changes","artist":"One Direction"},
    {"id":"us-032","title":"TIMBER","artist":"Pitbull"},
    {"id":"us-033","title":"Texas Hold 'Em","artist":"Beyoncé"},
    {"id":"us-034","title":"Stick Season","artist":"Noah Kahan"},
    {"id":"us-035","title":"Greedy","artist":"Tate McRae"},
    {"id":"us-036","title":"Flowers","artist":"Miley Cyrus"},
    {"id":"us-037","title":"Cruel Summer","artist":"Taylor Swift"},
    {"id":"us-038","title":"As It Was","artist":"Harry Styles"},
    {"id":"us-039","title":"Anti-Hero","artist":"Taylor Swift"},
    {"id":"us-040","title":"vampire","artist":"Olivia Rodrigo"},
    {"id":"us-041","title":"Paint The Town Red","artist":"Doja Cat"},
    {"id":"us-042","title":"Kill Bill","artist":"SZA"},
    {"id":"us-043","title":"Snooze","artist":"SZA"},
    {"id":"us-044","title":"Saturn","artist":"SZA"},
    {"id":"us-045","title":"Peekaboo","artist":"Kendrick Lamar"},
    {"id":"us-046","title":"squabble up","artist":"Kendrick Lamar"},
    {"id":"us-047","title":"Love Me Not","artist":"Ravyn Lenae"},
    {"id":"us-048","title":"The Door","artist":"Teddy Swims"},
    {"id":"us-049","title":"Busy Woman","artist":"Sabrina Carpenter"},
    {"id":"us-050","title":"Bed Chem","artist":"Sabrina Carpenter"},
    {"id":"us-051","title":"CHIHIRO","artist":"Billie Eilish"},
    {"id":"us-052","title":"LUNCH","artist":"Billie Eilish"},
    {"id":"us-053","title":"Blue","artist":"Billie Eilish"},
    {"id":"us-054","title":"Disease","artist":"Lady Gaga"},
    {"id":"us-055","title":"Mantra","artist":"Jennie"},
    {"id":"us-056","title":"like JENNIE","artist":"Jennie"},
    {"id":"us-057","title":"APT. Remix","artist":"ROSÉ"},
    {"id":"us-058","title":"Number One Girl","artist":"ROSÉ"},
    {"id":"us-059","title":"Whiplash","artist":"aespa"},
    {"id":"us-060","title":"Supernatural","artist":"NewJeans"},
]

CATALOG_GB = [
    {"id":"gb-001","title":"Ordinary","artist":"Alex Warren"},
    {"id":"gb-002","title":"Messy","artist":"Lola Young"},
    {"id":"gb-003","title":"Die With A Smile","artist":"Lady Gaga & Bruno Mars"},
    {"id":"gb-004","title":"Stargazing","artist":"Myles Smith"},
    {"id":"gb-005","title":"APT.","artist":"ROSÉ & Bruno Mars"},
    {"id":"gb-006","title":"That's So True","artist":"Gracie Abrams"},
    {"id":"gb-007","title":"BIRDS OF A FEATHER","artist":"Billie Eilish"},
    {"id":"gb-008","title":"Espresso","artist":"Sabrina Carpenter"},
    {"id":"gb-009","title":"Sailor Song","artist":"Gigi Perez"},
    {"id":"gb-010","title":"Good Luck, Babe!","artist":"Chappell Roan"},
    {"id":"gb-011","title":"Lose Control","artist":"Teddy Swims"},
    {"id":"gb-012","title":"Beautiful Things","artist":"Benson Boone"},
    {"id":"gb-013","title":"Too Sweet","artist":"Hozier"},
    {"id":"gb-014","title":"Stick Season","artist":"Noah Kahan"},
    {"id":"gb-015","title":"A Bar Song (Tipsy)","artist":"Shaboozey"},
    {"id":"gb-016","title":"Taste","artist":"Sabrina Carpenter"},
    {"id":"gb-017","title":"Please Please Please","artist":"Sabrina Carpenter"},
    {"id":"gb-018","title":"Pink Pony Club","artist":"Chappell Roan"},
    {"id":"gb-019","title":"Luther","artist":"Kendrick Lamar & SZA"},
    {"id":"gb-020","title":"Who","artist":"Jimin"},
    {"id":"gb-021","title":"Night Changes","artist":"One Direction"},
    {"id":"gb-022","title":"As It Was","artist":"Harry Styles"},
    {"id":"gb-023","title":"Watermelon Sugar","artist":"Harry Styles"},
    {"id":"gb-024","title":"Adore You","artist":"Harry Styles"},
    {"id":"gb-025","title":"Easy On Me","artist":"Adele"},
    {"id":"gb-026","title":"Someone Like You","artist":"Adele"},
    {"id":"gb-027","title":"Sprinter","artist":"Dave & Central Cee"},
    {"id":"gb-028","title":"BAND4BAND","artist":"Central Cee & Lil Baby"},
    {"id":"gb-029","title":"GENRE","artist":"Unknown T"},
    {"id":"gb-030","title":"Kisses","artist":"Bl3ss & CamrinWatsin"},
    {"id":"gb-031","title":"Alibi","artist":"Ella Henderson"},
    {"id":"gb-032","title":"Training Season","artist":"Dua Lipa"},
    {"id":"gb-033","title":"Houdini","artist":"Dua Lipa"},
    {"id":"gb-034","title":"Illusion","artist":"Dua Lipa"},
    {"id":"gb-035","title":"Austin","artist":"Dasha"},
    {"id":"gb-036","title":"I Can Do It With A Broken Heart","artist":"Taylor Swift"},
    {"id":"gb-037","title":"Cruel Summer","artist":"Taylor Swift"},
    {"id":"gb-038","title":"Fortnight","artist":"Taylor Swift"},
    {"id":"gb-039","title":"End of Beginning","artist":"Djo"},
    {"id":"gb-040","title":"Anxiety","artist":"Doechii"},
    {"id":"gb-041","title":"Sports Car","artist":"Tate McRae"},
    {"id":"gb-042","title":"Greedy","artist":"Tate McRae"},
    {"id":"gb-043","title":"WILDFLOWER","artist":"Billie Eilish"},
    {"id":"gb-044","title":"CHIHIRO","artist":"Billie Eilish"},
    {"id":"gb-045","title":"Abracadabra","artist":"Lady Gaga"},
    {"id":"gb-046","title":"The Door","artist":"Teddy Swims"},
    {"id":"gb-047","title":"Busy Woman","artist":"Sabrina Carpenter"},
    {"id":"gb-048","title":"Bed Chem","artist":"Sabrina Carpenter"},
    {"id":"gb-049","title":"HOT TO GO!","artist":"Chappell Roan"},
    {"id":"gb-050","title":"Guess","artist":"Charli XCX"},
    {"id":"gb-051","title":"360","artist":"Charli XCX"},
    {"id":"gb-052","title":"Apple","artist":"Charli XCX"},
    {"id":"gb-053","title":"Sympathy is a knife","artist":"Charli XCX"},
    {"id":"gb-054","title":"Back to Friends","artist":"Sombr"},
    {"id":"gb-055","title":"undressed","artist":"Sombr"},
    {"id":"gb-056","title":"Nice To Meet You","artist":"Myles Smith"},
    {"id":"gb-057","title":"Wait for You","artist":"Myles Smith"},
    {"id":"gb-058","title":"Carnival","artist":"Kanye West & Ty Dolla $ign"},
    {"id":"gb-059","title":"TGIF","artist":"Gloria Gaynor"},
    {"id":"gb-060","title":"Espresso Live","artist":"Sabrina Carpenter"},
]

# IL arcs (hero jump preserved)
ARCS_IL = {
    "syn-001": [2,1,1,1,2,1,1,1],
    "syn-002": [1,2,3,2,1,3,2,2],
    "syn-003": [4,3,2,4,3,2,3,3],
    "syn-004": [None,None,42,35,28,22,22,4],
    "syn-005": [5,6,5,5,6,5,5,5],
    "syn-006": [None,None,None,None,None,None,None,6],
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
    # re-entry demo: present early, gap, return
    "syn-045": [30,28,None,None,None,None,None,35],
}

W40_SRC_IL = {
    "syn-001": {"apple":1,"shazam":2,"kworb":1},
    "syn-002": {"apple":4,"shazam":1,"kworb":3},
    "syn-003": {"apple":3,"shazam":4,"kworb":2},
    "syn-004": {"apple":5,"shazam":3,"kworb":8},
    "syn-005": {"apple":6,"shazam":6,"kworb":5},
    "syn-006": {"apple":8,"shazam":7,"kworb":6},
    "syn-007": {"apple":7,"shazam":8,"kworb":7},
    "syn-008": {"apple":9,"shazam":11,"kworb":10},
    "syn-009": {"apple":14,"shazam":9,"kworb":12},
    "syn-010": {"apple":12,"shazam":13,"kworb":11},
}

def monday(y,w): return date.fromisocalendar(y,w,1)
def norm(r): return (PENALTY_RANK if r is None else r)/CHART_SIZE
def blend(ranks): return sum(norm(ranks.get(s)) for s in SOURCES)/len(SOURCES)

def rise_velocity(hist):
    window = hist[-VELOCITY_WINDOW:]
    if len(window) < 2: return None
    start, end = window[0], window[-1]
    if start is None or end is None: return None
    return round((start - end) / max(1, len(window) - 1), 3)

def approx_src(rank: int, rng: random.Random, omit_chance: float = 0.08) -> dict:
    # Occasionally drop a source so overlap badges vary.
    base = {
        "apple": min(100, max(1, rank + rng.randint(-2, 3))),
        "shazam": min(100, max(1, rank + rng.randint(-3, 4))),
        "kworb": min(100, max(1, rank + rng.randint(-2, 2))),
    }
    if rng.random() < omit_chance:
        drop = rng.choice(list(SOURCES))
        base[drop] = None
    if rng.random() < omit_chance * 0.4:
        drop2 = rng.choice([s for s in SOURCES if base[s] is not None])
        if sum(1 for v in base.values() if v is not None) > 1:
            base[drop2] = None
    return base

def order_for_week(wi: int, arcs: dict, catalog: list, rng: random.Random) -> list[str]:
    slots: dict[int,str] = {}
    reserved=set()
    for sid, series in arcs.items():
        t = series[wi]
        if t is None: continue
        pos=int(round(t))
        for d in range(0,25):
            cands=[pos] if d==0 else [pos-d,pos+d]
            for c in cands:
                if 1<=c<=70 and c not in slots:
                    slots[c]=sid; reserved.add(sid); break
            if sid in reserved: break
    fillers=[s["id"] for s in catalog if s["id"] not in reserved]
    rng.shuffle(fillers)
    ordered=[]
    for pos in range(1,81):
        if pos in slots: ordered.append(slots[pos])
        elif fillers: ordered.append(fillers.pop(0))
    return ordered

def dominant_artists(rows, limit=6):
    m = {}
    for r in rows:
        a = r["artist"]
        if a not in m:
            m[a] = {"artist": a, "song_count": 1, "best_rank": r["rank"]}
        else:
            m[a]["song_count"] += 1
            m[a]["best_rank"] = min(m[a]["best_rank"], r["rank"])
    return sorted(m.values(), key=lambda x: (-x["song_count"], x["best_rank"]))[:limit]

def build_country(code: str, catalog: list, arcs: dict, w40_src: dict | None, seed: int, hero_id: str, jumper_force=True):
    rng = random.Random(seed)
    by_id = {s["id"]: s for s in catalog}
    weeks_dir = COUNTRIES_DIR / code / "weeks"
    weeks_dir.mkdir(parents=True, exist_ok=True)
    history = {s["id"]: [] for s in catalog}
    ever = {s["id"]: False for s in catalog}
    all_weeks = []

    for wi, wn in enumerate(WEEK_NUMS):
        mon = monday(YEAR, wn)
        ordered = order_for_week(wi, arcs, catalog, rng)[:TOP_N]
        if jumper_force and code == "IL":
            if wn == 39 and "syn-004" in ordered:
                ordered = [x for x in ordered if x != "syn-004"]
                ordered.insert(21, "syn-004")
                ordered = ordered[:TOP_N]
            if wn == 40:
                top = ["syn-001","syn-002","syn-003","syn-004","syn-005","syn-006","syn-007","syn-008","syn-009","syn-010"]
                rest = [x for x in ordered if x not in top]
                ordered = (top + rest)[:TOP_N]
        elif code == "US" and wn == 40:
            top = ["us-001","us-002","us-003","us-004","us-005","us-006","us-007","us-008","us-009","us-010"]
            rest = [x for x in ordered if x not in top]
            ordered = (top + rest)[:TOP_N]
        elif code == "GB" and wn == 40:
            top = ["gb-001","gb-002","gb-003","gb-004","gb-005","gb-006","gb-007","gb-008","gb-009","gb-010"]
            rest = [x for x in ordered if x not in top]
            ordered = (top + rest)[:TOP_N]

        prev = {r["song_id"]: r["rank"] for r in all_weeks[-1]["chart"]} if all_weeks else {}
        rows = []
        for i, sid in enumerate(ordered, 1):
            meta = by_id[sid]
            if sid in arcs and arcs[sid][wi] is None and not (code == "IL" and wn == 40 and sid in (w40_src or {})):
                # skip absent arc slots unless forced into W40 tops
                if sid not in ordered[:10] or arcs[sid][wi] is None:
                    # still allow if explicitly in ordered from other logic; only skip if arc says None
                    if arcs[sid][wi] is None and sid not in (w40_src or {}):
                        continue
            src = (w40_src or {}).get(sid) if (wn == 40 and w40_src and sid in w40_src) else approx_src(i, rng)
            # ensure all keys present
            src = {s: src.get(s) for s in SOURCES}
            present = [s for s in SOURCES if src[s] is not None]
            prev_r = prev.get(sid)
            was_ever = ever[sid]
            is_new = prev_r is None and not was_ever
            is_reentry = prev_r is None and was_ever
            hist_so_far = history[sid] + [i]
            peak = min([x for x in hist_so_far if x is not None] or [i])
            rows.append({
                "rank": i,
                "song_id": sid,
                "title": meta["title"],
                "artist": meta["artist"],
                "blended_score": round(blend(src), 6),
                "source_ranks": src,
                "movement": None if prev_r is None else prev_r - i,
                "is_new": is_new,
                "is_reentry": is_reentry,
                "weeks_on_chart": sum(1 for x in hist_so_far if x is not None),
                "peak_rank": peak,
                "rank_history": hist_so_far[-12:],
                "source_overlap": len(present),
                "sources_present": present,
                "rise_velocity": rise_velocity(hist_so_far),
                "apple_shazam_gap": (None if src["apple"] is None or src["shazam"] is None else src["apple"] - src["shazam"]),
                "_synthetic": True,
            })

        present_map = {r["song_id"]: r["rank"] for r in rows}
        for sid in history:
            history[sid].append(present_map.get(sid))
            if present_map.get(sid) is not None:
                ever[sid] = True
        for r in rows:
            h = history[r["song_id"]]
            r["weeks_on_chart"] = sum(1 for x in h if x is not None)
            r["rank_history"] = h[-12:]
            r["peak_rank"] = min(x for x in h if x is not None)
            r["rise_velocity"] = rise_velocity(h)

        week = {
            "_synthetic": True,
            "_label": "SYNTHETIC FIXTURE — NOT REAL CHART DATA. Do not ship after Gate 1.",
            "country": code,
            "week": wn, "year": YEAR, "week_label": f"Week {wn}" if code != "IL" else f"שבוע {wn}",
            "chart_date": mon.isoformat(),
            "chart_date_display": f"{mon.day}.{mon.month}.{mon.year}",
            "sources": list(SOURCES),
            "blend": {"formula": "avg_normalized_ranks", "chart_size": CHART_SIZE, "penalty_rank": PENALTY_RANK, "top_n": TOP_N},
            "chart": rows,
        }
        all_weeks.append(week)
        (weeks_dir / f"{YEAR}-W{wn:02d}.json").write_text(json.dumps(week, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    latest = all_weeks[-1]
    chart = latest["chart"]
    newcomers = [r for r in chart if r.get("is_new") or r.get("is_reentry")][:8]
    droppers = sorted([r for r in chart if isinstance(r.get("movement"), int) and r["movement"] < 0], key=lambda r: r["movement"])[:8]
    long_runners = sorted(chart, key=lambda r: (-r["weeks_on_chart"], r["rank"]))[:8]
    hero = next((r for r in chart if r["song_id"] == hero_id), chart[0])
    # Prefer biggest climber as hero if designated missing
    if hero["song_id"] != hero_id:
        climbers = [r for r in chart if isinstance(r.get("movement"), int)]
        if climbers:
            hero = max(climbers, key=lambda r: r["movement"] or 0)

    songs_index = []
    for s in catalog:
        h = history[s["id"]]
        if not any(x is not None for x in h):
            continue
        apps = [{"year": YEAR, "week": WEEK_NUMS[i], "chart_date": monday(YEAR, WEEK_NUMS[i]).isoformat(), "rank": h[i]}
                for i in range(len(WEEK_NUMS)) if h[i] is not None]
        songs_index.append({
            "song_id": s["id"], "title": s["title"], "artist": s["artist"],
            "weeks_on_chart": len(apps), "peak_rank": min(a["rank"] for a in apps),
            "latest_rank": next((x for x in reversed(h) if x is not None), None),
            "rank_history": h[-12:], "appearances": apps, "_synthetic": True,
        })

    manifest = {
        "_synthetic": True, "_label": "SYNTHETIC FIXTURE MANIFEST — NOT REAL CHART DATA",
        "generated_at": "2026-09-30T11:00:00+03:00",
        "purpose": "Phase 2 UI development only. Swap for SQLite after Gate 1.",
        "gate": "FIXTURES_ONLY",
        "country": code,
        "weeks": [{"year": w["year"], "week": w["week"], "chart_date": w["chart_date"], "file": f"weeks/{w['year']}-W{w['week']:02d}.json"} for w in all_weeks],
        "latest": {"year": latest["year"], "week": latest["week"], "chart_date": latest["chart_date"],
                   "file": f"weeks/{latest['year']}-W{latest['week']:02d}.json", "hero_song_id": hero["song_id"]},
        "blend_formula": {
            "name": "avg_normalized_ranks",
            "description": "score=rank/CHART_SIZE if present else PENALTY_RANK/CHART_SIZE; blend=mean(apple,shazam,kworb); sort asc; top 50.",
            "chart_size": CHART_SIZE, "penalty_rank": PENALTY_RANK, "sources": list(SOURCES), "weights": "equal",
        },
    }
    page_bundle = {
        "_synthetic": True,
        "_label": "SYNTHETIC PAGE BUNDLE — NOT REAL CHART DATA. Never ship as production.",
        "country": code,
        "manifest": manifest,
        "latest_week": latest,
        "hero": hero,
        "sections": {
            "newcomers": newcomers,
            "droppers": droppers,
            "long_runners": long_runners,
            "dominant_artists": dominant_artists(chart),
        },
        "songs_index": songs_index,
    }
    cdir = COUNTRIES_DIR / code
    (cdir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (cdir / "page-bundle.json").write_text(json.dumps(page_bundle, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (cdir / "songs-index.json").write_text(json.dumps({"_synthetic": True, "_label": "SYNTHETIC", "country": code, "songs": songs_index}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[{code}] hero={hero['title']} #{hero['rank']} mov={hero.get('movement')} rows={len(chart)} artists={len(page_bundle['sections']['dominant_artists'])}")
    return page_bundle


def build_us_arcs(catalog):
    arcs = {}
    # Smooth top holds + one jumper + newcomers
    arcs["us-001"] = [2,1,1,1,1,1,1,1]
    arcs["us-002"] = [5,4,3,3,2,2,2,2]
    arcs["us-003"] = [3,3,2,2,3,3,3,3]
    arcs["us-004"] = [None, None, 40, 32, 25, 18, 12, 4]  # jumper
    arcs["us-005"] = [1,2,4,5,4,5,4,5]
    arcs["us-006"] = [None, None, None, None, None, None, None, 6]
    arcs["us-007"] = [8,7,6,7,6,7,6,7]
    arcs["us-008"] = [6,6,5,6,7,8,7,8]
    arcs["us-009"] = [10,9,9,8,8,9,8,9]
    arcs["us-010"] = [12,11,10,11,10,11,10,10]
    arcs["us-042"] = [15,14,13,12,11,10,9,11]  # SZA multi
    arcs["us-043"] = [20,18,16,15,14,13,12,13]
    arcs["us-044"] = [None, None, None, 45, 35, 28, 20, 15]
    # re-entry
    arcs["us-036"] = [25, 22, None, None, None, None, None, 28]
    return arcs


def build_gb_arcs(catalog):
    arcs = {}
    arcs["gb-001"] = [3,2,1,1,1,1,1,1]
    arcs["gb-002"] = [None, None, 35, 28, 20, 14, 10, 2]  # jumper
    arcs["gb-003"] = [1,1,2,2,2,2,2,3]
    arcs["gb-004"] = [4,3,3,4,3,4,3,4]
    arcs["gb-005"] = [5,5,4,5,4,5,4,5]
    arcs["gb-006"] = [None, None, None, None, None, None, None, 6]
    arcs["gb-007"] = [6,6,5,6,7,6,5,7]
    arcs["gb-008"] = [8,7,7,8,7,8,7,8]
    arcs["gb-009"] = [12,11,10,9,8,9,8,9]
    arcs["gb-010"] = [14,13,12,11,10,11,10,10]
    arcs["gb-027"] = [9,8,9,10,11,12,11,12]
    arcs["gb-028"] = [11,10,11,12,13,14,13,14]
    arcs["gb-050"] = [18,16,15,14,13,12,11,11]
    arcs["gb-032"] = [20,18,None,None,None,None,None,22]  # re-entry
    return arcs


def main():
    if COUNTRIES_DIR.exists():
        shutil.rmtree(COUNTRIES_DIR)
    COUNTRIES_DIR.mkdir(parents=True)

    # Clean legacy flat weeks / root bundles (replaced by countries/)
    legacy_weeks = OUT / "weeks"
    if legacy_weeks.exists():
        shutil.rmtree(legacy_weeks)

    il = build_country("IL", CATALOG_IL, ARCS_IL, W40_SRC_IL, seed=42, hero_id="syn-004")
    us_arcs = build_us_arcs(CATALOG_US)
    us_w40 = {
        "us-001": {"apple":1,"shazam":2,"kworb":1},
        "us-002": {"apple":2,"shazam":3,"kworb":2},
        "us-003": {"apple":4,"shazam":1,"kworb":5},
        "us-004": {"apple":6,"shazam":4,"kworb":3},
        "us-005": {"apple":5,"shazam":6,"kworb":4},
    }
    us = build_country("US", CATALOG_US, us_arcs, us_w40, seed=7, hero_id="us-004", jumper_force=False)
    gb_arcs = build_gb_arcs(CATALOG_GB)
    gb_w40 = {
        "gb-001": {"apple":1,"shazam":1,"kworb":2},
        "gb-002": {"apple":3,"shazam":2,"kworb":4},
        "gb-003": {"apple":2,"shazam":4,"kworb":1},
        "gb-004": {"apple":5,"shazam":3,"kworb":6},
        "gb-005": {"apple":4,"shazam":5,"kworb":5},
    }
    gb = build_country("GB", CATALOG_GB, gb_arcs, gb_w40, seed=99, hero_id="gb-002", jumper_force=False)

    # Root page-bundle remains IL for backwards-compat imports / docs.
    (OUT / "page-bundle.json").write_text(json.dumps(il, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT / "manifest.json").write_text(json.dumps(il["manifest"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT / "songs-index.json").write_text(json.dumps({"_synthetic": True, "_label": "SYNTHETIC", "country": "IL", "songs": il["songs_index"]}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    (OUT / "README.md").write_text("""# SYNTHETIC FIXTURES — NOT REAL CHART DATA

> **GATE: FIXTURES_ONLY.** Phase 2 UI only. Never ship after Gate 1 SQLite swap.

Every JSON has `"_synthetic": true`. Lives under `fixtures/` (not `data/`).

Sources in schema: **apple**, **shazam**, **kworb** (equal-weight blend).

## Layout

| Path | Role |
|------|------|
| `countries/{CODE}/page-bundle.json` | Per-territory page payload |
| `countries/{CODE}/weeks/*.json` | Per-week top-50 |
| `page-bundle.json` | Convenience copy of IL (default) |

Fixture territories shipped for demo switching: **IL**, **US**, **GB**.
Other picker countries are schema-ready; UI shows an empty state until sync fills them.

```bash
python3 scripts/generate_synthetic_fixtures.py
```

After Gate 1: swap `web/src/data/source.ts` to SQLite keyed by country. Do not rename fixtures into `data/`.
""", encoding="utf-8")
    print("done", FIXTURE_COUNTRIES)


if __name__ == "__main__":
    main()
