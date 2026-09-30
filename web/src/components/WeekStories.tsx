import { useState } from "react";
import { usePreferences } from "../i18n";
import { heLangProps } from "../lib/text";
import type { ChartRow } from "../types";
import { Sparkline } from "./Sparkline";

export type StoryKey = "climber" | "newcomers" | "falls";

interface Props {
  climber: ChartRow;
  newcomers: ChartRow[];
  droppers: ChartRow[];
  onOpen: (songId: string) => void;
}

/**
 * The week in three stories — manual selector only (no auto-carousel).
 * Pairs existing metrics/text with quiet trajectory or list.
 */
export function WeekStories({ climber, newcomers, droppers, onOpen }: Props) {
  const { t } = usePreferences();
  const [story, setStory] = useState<StoryKey>("climber");

  const tabs: { key: StoryKey; label: string }[] = [
    { key: "climber", label: t("storyClimber") },
    { key: "newcomers", label: t("storyNewcomers") },
    { key: "falls", label: t("storyFalls") },
  ];

  return (
    <section className="week-stories editorial-module" aria-labelledby="week-stories-title">
      <header className="module-head">
        <p className="section-eyebrow">{t("thisWeek")}</p>
        <h2 id="week-stories-title" className="module-title">
          {t("weekInThreeStories")}
        </h2>
      </header>

      <div className="story-tabs" role="tablist" aria-label={t("weekInThreeStories")}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`story-tab-${tab.key}`}
            aria-selected={story === tab.key}
            aria-controls={`story-panel-${tab.key}`}
            className={`story-tab${story === tab.key ? " is-active" : ""}`}
            onClick={() => setStory(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        key={story}
        className="story-panel"
        role="tabpanel"
        id={`story-panel-${story}`}
        aria-labelledby={`story-tab-${story}`}
      >
        {story === "climber" && (
          <button type="button" className="story-feature" onClick={() => onOpen(climber.song_id)}>
            <div className="story-feature-meta">
              <span className="pill pill-primary">{t("thisWeeksClimber")}</span>
              <span className="story-rank mono">#{climber.rank}</span>
            </div>
            <h3 className="story-song" {...heLangProps(climber.title)}>
              {climber.title}
            </h3>
            <p className="story-artist" {...heLangProps(climber.artist)}>
              {climber.artist}
            </p>
            <p className="story-metric">
              ▲ {climber.movement ?? 0}{" "}
              {(climber.movement ?? 0) === 1 ? t("place") : t("places")} {t("thisWeek")}
              {climber.rise_velocity != null && climber.rise_velocity > 0
                ? ` · ${t("velocity")} +${climber.rise_velocity.toFixed(1)}`
                : ""}
              {` · ${t("peak")} #${climber.peak_rank}`}
            </p>
            <Sparkline history={climber.rank_history} width={160} height={40} forceAccent />
          </button>
        )}

        {story === "newcomers" && (
          <ul className="story-list">
            {newcomers.length === 0 && <li className="side-empty">{t("noNewcomers")}</li>}
            {newcomers.slice(0, 8).map((r) => (
              <li key={r.song_id}>
                <button type="button" className="story-list-row" onClick={() => onOpen(r.song_id)}>
                  <span className="story-list-rank mono">#{r.rank}</span>
                  <span className="story-list-text">
                    <span className="side-song" {...heLangProps(r.title)}>
                      {r.title}
                    </span>
                    <span className="side-sub">
                      <span {...heLangProps(r.artist)}>{r.artist}</span>
                      {" · "}
                      {r.is_reentry ? t("reentry") : t("new")}
                    </span>
                  </span>
                  <span className={`pill ${r.is_reentry ? "pill-reentry" : "pill-new"}`}>
                    {r.is_reentry ? t("reentry") : t("new")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {story === "falls" && (
          <ul className="story-list">
            {droppers.length === 0 && <li className="side-empty">{t("noBigDrops")}</li>}
            {droppers.slice(0, 8).map((r) => (
              <li key={r.song_id}>
                <button type="button" className="story-list-row" onClick={() => onOpen(r.song_id)}>
                  <span className="story-list-rank mono">#{r.rank}</span>
                  <span className="story-list-text">
                    <span className="side-song" {...heLangProps(r.title)}>
                      {r.title}
                    </span>
                    <span className="side-sub">
                      <span {...heLangProps(r.artist)}>{r.artist}</span>
                      {" · "}▼ {Math.abs(r.movement ?? 0)}
                    </span>
                  </span>
                  <Sparkline history={r.rank_history} width={56} height={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
