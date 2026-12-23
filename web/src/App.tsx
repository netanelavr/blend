import { useEffect, useMemo, useRef, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { getSongById, hasPageBundle, loadPageBundle } from "./data/source";
import { usePreferences } from "./i18n";
import { DEFAULT_COUNTRY } from "./types";
import { pickFeatured } from "./lib/featured";
import type { ChartSourceView } from "./lib/sources";
import type { ChartRow, SongIndexEntry, View } from "./types";
import { ChartTable } from "./components/ChartTable";
import { DominantArtists } from "./components/DominantArtists";
import { EditorialOpening } from "./components/EditorialOpening";
import { FixturesBanner } from "./components/FixturesBanner";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Search } from "./components/Search";
import { LongestRuns } from "./components/Sections";
import { SongDetail } from "./components/SongDetail";
import { WeekStories } from "./components/WeekStories";

/** Build a minimal SongIndexEntry from a chart row when songs_index misses the id. */
function songFromChartRow(row: ChartRow): SongIndexEntry {
  return {
    song_id: row.song_id,
    title: row.title,
    artist: row.artist,
    weeks_on_chart: row.weeks_on_chart,
    peak_rank: row.peak_rank,
    latest_rank: row.rank,
    rank_history: row.rank_history,
    appearances: [],
    _synthetic: row._synthetic,
  };
}

/** Shareable song URL: ?song=<id> (survives fresh load; no server rewrite needed). */
function songIdFromLocation(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("song")?.trim();
    if (q) return q;
    const path = window.location.pathname.replace(/\/+$/, "");
    const m = path.match(/\/song\/([^/]+)$/);
    return m ? decodeURIComponent(m[1]) : null;
  } catch {
    return null;
  }
}

function writeSongUrl(songId: string | null, replace = false) {
  const url = new URL(window.location.href);
  if (songId) {
    url.searchParams.set("song", songId);
  } else {
    url.searchParams.delete("song");
  }
  // Prefer query form; clear legacy path if present
  if (url.pathname.includes("/song/")) {
    url.pathname = url.pathname.replace(/\/song\/[^/]+\/?$/, "/") || "/";
  }
  const next = url.pathname + url.search + url.hash;
  if (replace) window.history.replaceState({}, "", next);
  else window.history.pushState({}, "", next);
}

export default function App() {
  const { locale, t, country, setCountry } = usePreferences();
  const [view, setView] = useState<View>(() => {
    const id = typeof window !== "undefined" ? songIdFromLocation() : null;
    return id ? { kind: "song", songId: id } : { kind: "home" };
  });
  /** Chart-row highlight (e.g. after jumping from the weekly climber). */
  const [highlightSongId, setHighlightSongId] = useState<string | null>(null);
  const [sourceView, setSourceView] = useState<ChartSourceView>("combined");

  const countryRef = useRef(country);
  useEffect(() => {
    // Skip initial mount so ?song= / /song/:id survives fresh load.
    if (countryRef.current === country) return;
    countryRef.current = country;
    setView({ kind: "home" });
    setHighlightSongId(null);
    setSourceView("combined");
    writeSongUrl(null, true);
  }, [country]);

  const bundle = useMemo(() => loadPageBundle(country), [country]);
  const ready = hasPageBundle(country) && bundle != null;
  const featured = useMemo(
    () => (ready && bundle ? pickFeatured(bundle.latest_week.chart) : null),
    [ready, bundle]
  );

  const openSong = (songId: string) => {
    setHighlightSongId(null);
    setView({ kind: "song", songId });
    writeSongUrl(songId);
  };
  const goHome = () => {
    setView({ kind: "home" });
    writeSongUrl(null);
  };
  const chartRow =
    view.kind === "song" && ready
      ? bundle.latest_week.chart.find((r) => r.song_id === view.songId) ??
        (featured?.row.song_id === view.songId ? featured.row : undefined)
      : undefined;
  const indexed = view.kind === "song" && ready ? getSongById(country, view.songId) : undefined;
  const song = indexed ?? (chartRow ? songFromChartRow(chartRow) : undefined);

  const heroId = featured?.row.song_id;
  const viewingHero = view.kind === "song" && heroId != null && view.songId === heroId;
  const heroInChart =
    ready && heroId != null
      ? bundle.latest_week.chart.some((r) => r.song_id === heroId)
      : false;

  /**
   * Weekly climber click: clear outcome — never silently vanish.
   * 1) If the climber is on this week's chart → stay on home, scroll to + highlight the row.
   * 2) Else open song detail (with climber badge) so the card is replaced by an explicit panel.
   * 3) If the song is missing from the index entirely → stay on home and show empty state under Hero.
   */
  const onHeroActivate = (songId: string) => {
    if (!ready) return;
    const inChart = bundle.latest_week.chart.some((r) => r.song_id === songId);
    const inIndex = getSongById(country, songId) != null;
    if (inChart) {
      setView({ kind: "home" });
      writeSongUrl(null);
      setHighlightSongId(songId);
      return;
    }
    if (inIndex) {
      setHighlightSongId(null);
      setView({ kind: "song", songId });
      writeSongUrl(songId);
      return;
    }
    setView({ kind: "home" });
    writeSongUrl(null);
    setHighlightSongId(songId);
  };

  useEffect(() => {
    if (view.kind !== "song") return;
    window.scrollTo({ top: 0, behavior: "auto" });
    const id = window.requestAnimationFrame(() => {
      document.getElementById("song-detail")?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(id);
  }, [view]);

  useEffect(() => {
    if (view.kind !== "home" || !highlightSongId) return;
    const el = document.querySelector<HTMLElement>(
      `[data-song-id="${CSS.escape(highlightSongId)}"]`
    );
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const timer = window.setTimeout(() => setHighlightSongId(null), 5000);
      return () => window.clearTimeout(timer);
    }
  }, [view.kind, highlightSongId]);

  // Browser back/forward + fresh-load survival for ?song=
  useEffect(() => {
    const onPop = () => {
      const id = songIdFromLocation();
      if (id) {
        setHighlightSongId(null);
        setView({ kind: "song", songId: id });
      } else {
        setView({ kind: "home" });
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const heroMissingFromChart =
    highlightSongId != null &&
    heroId != null &&
    highlightSongId === heroId &&
    !heroInChart;

  const jumpSearch = () => {
    document.getElementById("song-search")?.focus();
    document.getElementById("search-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const jumpChart = () => {
    document.getElementById("top50-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="app-shell" dir={locale === "he" ? "rtl" : "ltr"}>
      <Analytics />
      <div className="app frame">
        <span className="frame-junction frame-tl" aria-hidden />
        <span className="frame-junction frame-tr" aria-hidden />
        <span className="frame-junction frame-bl" aria-hidden />
        <span className="frame-junction frame-br" aria-hidden />

        <Header
          weekNumber={bundle?.latest_week.week}
          year={bundle?.latest_week.year}
          chartDate={bundle?.latest_week.chart_date}
          onHome={goHome}
          shareSongTitle={view.kind === "song" ? song?.title : undefined}
          shareSongArtist={view.kind === "song" ? song?.artist : undefined}
        />

        <main className="main-content">
        {!ready ? (
          <section className="empty-state">
            <p className="empty-title">{t("noCountryData")}</p>
            <p className="empty-body">{t("noCountryDataBody")}</p>
            {country !== DEFAULT_COUNTRY ? (
              <button
                type="button"
                className="btn-pill btn-primary empty-cta"
                onClick={() => setCountry(DEFAULT_COUNTRY)}
              >
                {t("switchToIsrael")}
              </button>
            ) : null}
          </section>
        ) : view.kind === "song" && song ? (
          <SongDetail
            song={song}
            chartRow={chartRow}
            onBack={goHome}
            isWeeklyClimber={viewingHero && featured?.kind === "climb"}
            isBiggestDebut={viewingHero && featured?.kind === "debut"}
          />
        ) : view.kind === "song" ? (
          <section className="detail" id="song-detail" tabIndex={-1}>
            <button type="button" className="back-btn" onClick={goHome}>
              {locale === "he" ? "→" : "←"} {t("backToChart")}
            </button>
            <div className="empty-state">
              <p className="empty-title">{t("songNotFound")}</p>
              <p className="empty-body">{t("notCurrentFixture")}</p>
              <button type="button" className="btn-pill btn-primary empty-cta" onClick={goHome}>
                {t("backToChartCta")}
              </button>
            </div>
          </section>
        ) : (
          <>
            <FixturesBanner />
            <EditorialOpening
              weekNumber={bundle.latest_week.week}
              year={bundle.latest_week.year}
              chartDate={bundle.latest_week.chart_date}
              onJumpChart={jumpChart}
              onJumpSearch={jumpSearch}
            />
            {featured ? (
              <Hero
                hero={featured.row}
                kind={featured.kind}
                weekNumber={bundle.latest_week.week}
                year={bundle.latest_week.year}
                onOpen={onHeroActivate}
                active={highlightSongId === heroId}
                actionHint={heroInChart ? t("showOnChart") : t("openSongDetail")}
              />
            ) : null}
            {featured && heroMissingFromChart ? (
              <section className="empty-state hero-empty" role="status">
                <p className="empty-title">{t("climberNotOnChart")}</p>
                <p className="empty-body">{t("climberNotOnChartBody")}</p>
              </section>
            ) : null}
            <div id="search-anchor">
              <Search onOpen={openSong} />
            </div>
            <WeekStories
              climber={featured?.row ?? bundle.hero}
              newcomers={bundle.sections.newcomers}
              droppers={bundle.sections.droppers}
              onOpen={openSong}
            />
            <DominantArtists artists={bundle.sections.dominant_artists} />
            <div id="top50-anchor">
              <ChartTable
                rows={bundle.latest_week.chart}
                onOpen={openSong}
                limit={50}
                highlightSongId={highlightSongId}
                sourceView={sourceView}
                onSourceViewChange={setSourceView}
                bundle={bundle}
              />
            </div>
            <LongestRuns longRunners={bundle.sections.long_runners} onOpen={openSong} />
          </>
        )}
        </main>
        <Footer />
      </div>
    </div>
  );
}
