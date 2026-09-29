import { useEffect, useState } from "react";
import {
  DATA_MODE,
  getSongById,
  loadPageBundle,
  loadPageBundleAsync,
} from "./data/source";
import type { PageBundle, View } from "./types";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ChartTable } from "./components/ChartTable";
import { Sections } from "./components/Sections";
import { Search } from "./components/Search";
import { SongDetail } from "./components/SongDetail";
import { Footer } from "./components/Footer";

export default function App() {
  const [bundle, setBundle] = useState<PageBundle>(() => loadPageBundle());
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>({ kind: "home" });
  const [dataMode, setDataMode] = useState(DATA_MODE);

  useEffect(() => {
    let cancelled = false;
    loadPageBundleAsync().then((b) => {
      if (cancelled) return;
      setBundle(b);
      setDataMode(DATA_MODE);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const week = bundle.latest_week;
  const openSong = (songId: string) => setView({ kind: "song", songId });
  const goHome = () => setView({ kind: "home" });

  const song =
    view.kind === "song" ? getSongById(view.songId, bundle) : undefined;

  return (
    <div className="app-shell">
      <div className="app">
        <Header
          weekLabel={week.week_label}
          dateDisplay={week.chart_date_display}
          onHome={goHome}
        />

        {view.kind === "song" && song ? (
          <SongDetail song={song} onBack={goHome} />
        ) : view.kind === "song" ? (
          <section className="detail">
            <button type="button" className="back-btn" onClick={goHome}>
              → חזרה למצעד
            </button>
            <p>שיר לא נמצא בהדמיה.</p>
          </section>
        ) : (
          <>
            {bundle.hero && <Hero hero={bundle.hero} onOpen={openSong} />}
            <Search bundle={bundle} onOpen={openSong} />
            <ChartTable rows={week.chart} onOpen={openSong} limit={50} />
            <Sections
              newcomers={bundle.sections.newcomers}
              droppers={bundle.sections.droppers}
              longRunners={bundle.sections.long_runners}
              onOpen={openSong}
            />
          </>
        )}

        <Footer dataMode={dataMode} hydrated={ready} />
      </div>
    </div>
  );
}
