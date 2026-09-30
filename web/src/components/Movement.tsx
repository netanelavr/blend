import { usePreferences } from "../i18n";

interface Props {
  movement: number | null;
  isNew?: boolean;
  isReentry?: boolean;
}

export function Movement({ movement, isNew, isReentry }: Props) {
  const { t } = usePreferences();
  if (isReentry) {
    return <span className="pill pill-reentry">{t("reentry")}</span>;
  }
  if (isNew || movement == null) {
    return <span className="pill pill-new">{t("new")}</span>;
  }
  if (movement === 0) {
    return <span className="mov mov-flat">▬</span>;
  }
  if (movement > 0) {
    return (
      <span className="mov mov-up">
        <span className="mov-n">{movement}</span>
        <span aria-hidden>▲</span>
      </span>
    );
  }
  return (
    <span className="mov mov-down">
      <span className="mov-n">{Math.abs(movement)}</span>
      <span aria-hidden>▼</span>
    </span>
  );
}
