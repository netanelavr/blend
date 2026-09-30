import { useMemo, useState } from "react";
import { getSongById, loadPageBundle } from "./data/source";
import type { View } from "./types";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ChartTable } from "./components/ChartTable";
import { Sections } from "./components/Sections";
import { Search } from "./components/Search";
import { SongDetail } from "./components/SongDetail";
import { Footer } from "./components/Footer";
import { Analytics } from "@vercel/analytics/react";

export default function App() {
  const bundle = useMemo(() => loadPageBundle(), []);
  const [view, setView] = useState<View>({ kind: "home" });

  const week = bundle.latest_week;
  const openSong = (songId: string) => setView({ kind: "song", songId });
  const goHome = () => setView({ kind: "home" });

  const song = view.kind === "song" ? getSongById(view.songId) : undefined;

  return (
    <div className="app-shell">
      <Analytics />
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
              ← Back to chart
            </button>
            <div className="empty-state">
              <p className="empty-title">Song not found</p>
              <p className="empty-body">This track is not in the current fixture set.</p>
            </div>
          </section>
        ) : (
          <>
            <Hero hero={bundle.hero} onOpen={openSong} />
            <Search onOpen={openSong} />
            <ChartTable rows={week.chart} onOpen={openSong} limit={50} />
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
