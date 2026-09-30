interface Props {
  weekLabel: string;
  dateDisplay: string;
  onHome: () => void;
}

export function Header({ weekLabel, dateDisplay, onHome }: Props) {
  return (
    <header className="header">
      <button type="button" className="wordmark" onClick={onHome}>
        <span className="wordmark-mark" aria-hidden />
        <span className="wordmark-stack">
          <span className="wordmark-text">chart-pulse</span>
          <span className="wordmark-he" lang="he" dir="auto">
            מה ישראל שומע באמת
          </span>
        </span>
      </button>
      <p className="subheader">
        Blended chart · Spotify × Shazam × Apple Music · {weekLabel} ·{" "}
        {dateDisplay}
      </p>
      <div className="badge-row">
        <span className="badge-weekly">Weekly chart</span>
      </div>
    </header>
  );
}
