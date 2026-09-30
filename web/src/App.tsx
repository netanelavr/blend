import { useMemo, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { getSongById, loadPageBundle } from "./data/source";
import { usePreferences } from "./i18n";
import type { View } from "./types";
import { ChartTable } from "./components/ChartTable";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Search } from "./components/Search";
import { Sections } from "./components/Sections";
import { SongDetail } from "./components/SongDetail";

export default function App() {
  const bundle = useMemo(() => loadPageBundle(), []);
  const { locale, t } = usePreferences();
  const [view, setView] = useState<View>({ kind: "home" });
  const week = bundle.latest_week;
  const openSong = (songId: string) => setView({ kind: "song", songId });
  const goHome = () => setView({ kind: "home" });
  const song = view.kind === "song" ? getSongById(view.songId) : undefined;

  return (
    <div className="app-shell" dir={locale === "he" ? "rtl" : "ltr"}>
      <Analytics />
      <div className="app">
        <Header weekNumber={week.week} year={week.year} chartDate={week.chart_date} onHome={goHome} />
        {view.kind === "song" && song ? (
          <SongDetail song={song} onBack={goHome} />
        ) : view.kind === "song" ? (
          <section className="detail">
            <button type="button" className="back-btn" onClick={goHome}>← {t("backToChart")}</button>
            <div className="empty-state"><p className="empty-title">{t("songNotFound")}</p><p className="empty-body">{t("notCurrentFixture")}</p></div>
          </section>
        ) : (
          <>
            <Hero hero={bundle.hero} onOpen={openSong} />
            <Search onOpen={openSong} />
            <ChartTable rows={week.chart} onOpen={openSong} limit={50} />
            <Sections newcomers={bundle.sections.newcomers} droppers={bundle.sections.droppers} longRunners={bundle.sections.long_runners} onOpen={openSong} />
          </>
        )}
        <Footer />
      </div>
    </div>
  );
}
