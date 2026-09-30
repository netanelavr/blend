import { usePreferences } from "../i18n";

interface Props {
  movement: number | null;
  isNew?: boolean;
  isReentry?: boolean;
}

export function Movement({ movement, isNew, isReentry }: Props) {
  const { t } = usePreferences();
  if (isReentry) {
    return (
      <span className="pill pill-reentry" aria-label={t("reentry")}>
        {t("reentry")}
      </span>
    );
  }
  if (isNew || movement == null) {
    return (
      <span className="pill pill-new" aria-label={t("new")}>
        {t("new")}
      </span>
    );
  }
  if (movement === 0) {
    return (
      <span className="mov mov-flat" aria-label={t("noChange")}>
        ▬
      </span>
    );
  }
  if (movement > 0) {
    return (
      <span className="mov mov-up" aria-label={`${t("up")} ${movement}`}>
        <span className="mov-n mono">{movement}</span>
        <span aria-hidden>▲</span>
      </span>
    );
  }
  return (
    <span className="mov mov-down" aria-label={`${t("down")} ${Math.abs(movement)}`}>
      <span className="mov-n mono">{Math.abs(movement)}</span>
      <span aria-hidden>▼</span>
    </span>
  );
}
