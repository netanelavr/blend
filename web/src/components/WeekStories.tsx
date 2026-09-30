import { useState } from "react";
import { usePreferences } from "../i18n";
import { heLangOnly } from "../lib/text";
import type { ChartRow } from "../types";
import { Sparkline } from "./Sparkline";

export type StoryKey = "newcomers" | "falls";

interface Props {
  climber: ChartRow;
  newcomers: ChartRow[];
  droppers: ChartRow[];
  onOpen: (songId: string) => void;
}

/**
 * Week stories — newcomers & falls only.
 * Featured climber lives once in Hero (not duplicated here).
 */
export function WeekStories({ newcomers, droppers, onOpen }: Props) {
  const { t } = usePreferences();
  const [story, setStory] = useState<StoryKey>("newcomers");

  const tabs: { key: StoryKey; label: string }[] = [
    { key: "newcomers", label: t("storyNewcomers") },
    { key: "falls", label: t("storyFalls") },
  ];

  return (
    <section className="week-stories editorial-module" aria-labelledby="week-stories-title">
      <header className="module-head">
        <p className="section-eyebrow">{t("thisWeek")}</p>
        <h2 id="week-stories-title" className="module-title">
          {t("weekInStories")}
        </h2>
      </header>

      <div className="story-tabs" role="tablist" aria-label={t("weekInStories")}>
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
        {story === "newcomers" && (
          <ul className="story-list">
            {newcomers.length === 0 && <li className="side-empty">{t("noNewcomers")}</li>}
            {newcomers.slice(0, 8).map((r) => (
              <li key={r.song_id}>
                <button type="button" className="story-list-row" onClick={() => onOpen(r.song_id)}>
                  <span className="story-list-rank mono">#{r.rank}</span>
                  <span className="story-list-text">
                    <span className="side-song" {...heLangOnly(r.title)}>
                      {r.title}
                    </span>
                    <span className="side-sub">
                      <span {...heLangOnly(r.artist)}>{r.artist}</span>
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
                    <span className="side-song" {...heLangOnly(r.title)}>
                      {r.title}
                    </span>
                    <span className="side-sub">
                      <span {...heLangOnly(r.artist)}>{r.artist}</span>
                      {" · "}
                      <bdi>▼ {Math.abs(r.movement ?? 0)}</bdi>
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
