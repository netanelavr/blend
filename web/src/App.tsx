import { useEffect, useMemo, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { getSongById, hasFixtureBundle, loadPageBundle } from "./data/source";
import { usePreferences } from "./i18n";
import type { View } from "./types";
import { ChartTable } from "./components/ChartTable";
import { DominantArtists } from "./components/DominantArtists";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Search } from "./components/Search";
import { Sections } from "./components/Sections";
import { SongDetail } from "./components/SongDetail";

export default function App() {
  const { locale, t, country } = usePreferences();
  const [view, setView] = useState<View>({ kind: "home" });

  // Reset song view when switching territory so we don't show a stale id.
  useEffect(() => {
    setView({ kind: "home" });
  }, [country]);

  const bundle = useMemo(() => loadPageBundle(country), [country]);
  const ready = hasFixtureBundle(country) && bundle != null;

  const openSong = (songId: string) => setView({ kind: "song", songId });
  const goHome = () => setView({ kind: "home" });
  const song = view.kind === "song" && ready ? getSongById(country, view.songId) : undefined;
  const chartRow =
    view.kind === "song" && ready
      ? bundle.latest_week.chart.find((r) => r.song_id === view.songId)
      : undefined;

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
          <SongDetail song={song} chartRow={chartRow} onBack={goHome} />
        ) : view.kind === "song" ? (
          <section className="detail">
            <button type="button" className="back-btn" onClick={goHome}>← {t("backToChart")}</button>
            <div className="empty-state">
              <p className="empty-title">{t("songNotFound")}</p>
              <p className="empty-body">{t("notCurrentFixture")}</p>
            </div>
          </section>
        ) : (
          <>
            <Hero hero={bundle.hero} onOpen={openSong} />
            <Search onOpen={openSong} />
            <DominantArtists artists={bundle.sections.dominant_artists} />
            <ChartTable rows={bundle.latest_week.chart} onOpen={openSong} limit={50} />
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
