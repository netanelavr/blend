import { useEffect, useMemo, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { getSongById, hasPageBundle, loadPageBundle } from "./data/source";
import { usePreferences } from "./i18n";
import type { ChartRow, SongIndexEntry, View } from "./types";
import { ChartTable } from "./components/ChartTable";
import { DominantArtists } from "./components/DominantArtists";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Search } from "./components/Search";
import { Sections } from "./components/Sections";
import { SongDetail } from "./components/SongDetail";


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

export default function App() {
  const { locale, t, country } = usePreferences();
  const [view, setView] = useState<View>({ kind: "home" });
  /** Chart-row highlight (e.g. after jumping from the weekly climber). */
  const [highlightSongId, setHighlightSongId] = useState<string | null>(null);

  // Reset song view when switching territory so we don't show a stale id.
  useEffect(() => {
    setView({ kind: "home" });
    setHighlightSongId(null);
  }, [country]);

  const bundle = useMemo(() => loadPageBundle(country), [country]);
  const ready = hasPageBundle(country) && bundle != null;

  const openSong = (songId: string) => {
    setHighlightSongId(null);
    setView({ kind: "song", songId });
  };
  const goHome = () => {
    setView({ kind: "home" });
  };
  const chartRow =
    view.kind === "song" && ready
      ? bundle.latest_week.chart.find((r) => r.song_id === view.songId) ??
        (bundle.hero.song_id === view.songId ? bundle.hero : undefined)
      : undefined;
  const indexed = view.kind === "song" && ready ? getSongById(country, view.songId) : undefined;
  const song = indexed ?? (chartRow ? songFromChartRow(chartRow) : undefined);

  const heroId = ready ? bundle.hero?.song_id : undefined;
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
      setHighlightSongId(songId);
      return;
    }
    if (inIndex) {
      setHighlightSongId(null);
      setView({ kind: "song", songId });
      return;
    }
    // Missing from real data — keep Hero visible; surface empty state via highlight miss.
    setView({ kind: "home" });
    setHighlightSongId(songId);
  };

  // Land at top whenever we open a song panel.
  useEffect(() => {
    if (view.kind !== "song") return;
    window.scrollTo({ top: 0, behavior: "auto" });
    const id = window.requestAnimationFrame(() => {
      document.getElementById("song-detail")?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(id);
  }, [view]);

  // Scroll highlighted chart row into view; clear after a short pulse window.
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
    // Highlight id not on chart — leave it set so Hero can show the empty state.
  }, [view.kind, highlightSongId]);

  const heroMissingFromChart =
    highlightSongId != null &&
    heroId != null &&
    highlightSongId === heroId &&
    !heroInChart;

  return (
    <div className="app-shell" dir={locale === "he" ? "rtl" : "ltr"}>
      <Analytics />
      <div className="app">
        <Header
          weekNumber={bundle?.latest_week.week}
          year={bundle?.latest_week.year}
          chartDate={bundle?.latest_week.chart_date}
          onHome={goHome}
        />
        {!ready ? (
          <section className="empty-state">
            <p className="empty-title">{t("noCountryData")}</p>
            <p className="empty-body">{t("noCountryDataBody")}</p>
          </section>
        ) : view.kind === "song" && song ? (
          <>
            {/* Keep climber visible when its own detail is open — never silently vanish. */}
            {viewingHero ? (
              <Hero
                hero={bundle.hero}
                onOpen={goHome}
                active
                actionHint={t("backToChart")}
              />
            ) : null}
            <SongDetail
              song={song}
              chartRow={chartRow}
              onBack={goHome}
              isWeeklyClimber={viewingHero}
            />
          </>
        ) : view.kind === "song" ? (
          <section className="detail" id="song-detail" tabIndex={-1}>
            <button type="button" className="back-btn" onClick={goHome}>
              ← {t("backToChart")}
            </button>
            <div className="empty-state">
              <p className="empty-title">{t("songNotFound")}</p>
              <p className="empty-body">{t("notCurrentFixture")}</p>
            </div>
          </section>
        ) : (
          <>
            <Hero
              hero={bundle.hero}
              onOpen={onHeroActivate}
              active={highlightSongId === heroId}
              actionHint={heroInChart ? t("showOnChart") : t("openSongDetail")}
            />
            {heroMissingFromChart ? (
              <section className="empty-state hero-empty" role="status">
                <p className="empty-title">{t("climberNotOnChart")}</p>
                <p className="empty-body">{t("climberNotOnChartBody")}</p>
              </section>
            ) : null}
            <Search onOpen={openSong} />
            <DominantArtists artists={bundle.sections.dominant_artists} />
            <ChartTable
              rows={bundle.latest_week.chart}
              onOpen={openSong}
              limit={50}
              highlightSongId={highlightSongId}
            />
            <Sections
              newcomers={bundle.sections.newcomers}
              droppers={bundle.sections.droppers}
              longRunners={bundle.sections.long_runners}
              onOpen={openSong}
            />
          </>
        )}
        <Footer />
      </div>
    </div>
  );
}
