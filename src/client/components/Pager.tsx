import { useTranslation } from "react-i18next";
import type { Pagination } from "../../shared/pagination";
import { buttonSecondary } from "./ui";

/** Previous/next controls for a paginated list. Hidden when everything fits on one page. */
export function Pager({
  pagination,
  onChange,
}: {
  pagination: Pagination;
  onChange: (page: number) => void;
}) {
  const { t } = useTranslation();
  const { page, totalPages } = pagination;
  if (totalPages <= 1) return null;

  return (
    <nav aria-label={t("pagination.label")} className="flex items-center justify-between gap-3">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={buttonSecondary}
      >
        ← {t("pagination.previous")}
      </button>
      <span className="text-sm text-stone-600">{t("pagination.pageOf", { page, totalPages })}</span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={buttonSecondary}
      >
        {t("pagination.next")} →
      </button>
    </nav>
  );
}
