interface Props {
  weekLabel: string;
  dateDisplay: string;
  onHome: () => void;
}

export function Header({ weekLabel, dateDisplay, onHome }: Props) {
  return (
    <header className="header">
      <button type="button" className="wordmark" onClick={onHome}>
        <span className="dot" aria-hidden />
        <span className="wordmark-text">מה ישראל שומע באמת</span>
      </button>
      <p className="subheader">
        מצעד משולב — ספוטיפיי × שאזאם × אפל מיוזיק · {weekLabel} · {dateDisplay}
      </p>
      <div className="badge-row">
        <span className="badge-weekly">
          <span className="dot" aria-hidden />
          מצעד שבועי
        </span>
      </div>
    </header>
  );
}
