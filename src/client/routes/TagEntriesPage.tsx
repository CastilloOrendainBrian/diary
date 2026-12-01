import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { tags as tagsApi } from "../services/endpoints";
import type { EntryView, TagView } from "../../shared/entries";
import type { Pagination } from "../../shared/pagination";
import { Alert } from "../components/Alert";
import { card, linkButton } from "../components/ui";
import { Pager } from "../components/Pager";
import { formatLongDate } from "../lib/format";
import { useErrorText } from "../lib/use-error-text";

/** All notes that carry one tag, newest first. */
export default function TagEntriesPage() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const { id = "" } = useParams();
  const tagId = Number(id);
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);

  // Results are tagged with the id they belong to, so a late response never shows for another tag.
  const key = `${String(tagId)}:${String(page)}`;
  const [loaded, setLoaded] = useState<{
    key: string;
    tag?: TagView;
    items?: EntryView[];
    pagination?: Pagination;
    error?: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    tagsApi
      .entries(tagId, page)
      .then((result) => {
        if (active)
          setLoaded({
            key,
            tag: result.tag,
            items: result.entries,
            pagination: result.pagination,
          });
      })
      .catch((loadError: unknown) => {
        if (active) setLoaded({ key, error: errorText(loadError) });
      });
    return () => {
      active = false;
    };
  }, [tagId, page, key, errorText]);

  const current = loaded?.key === key ? loaded : null;

  function goToPage(next: number) {
    setParams({ page: String(next) });
  }

  return (
    <section className="space-y-5">
      <header className="space-y-1">
        <Link to="/tags" className={linkButton}>
          ← {t("tags.back")}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">
          {current?.tag ? `#${current.tag.name}` : t("tags.title")}
        </h1>
      </header>

      {current?.error && <Alert tone="error">{current.error}</Alert>}
      {!current && <p className="text-stone-500">{t("common.loading")}</p>}
      {current?.items?.length === 0 && <p className="text-stone-600">{t("tags.noEntries")}</p>}

      <ul className="space-y-3">
        {current?.items?.map((entry) => (
          <li key={entry.id}>
            <Link
              to={`/entries/${entry.id}`}
              className={`${card} block transition hover:border-stone-300`}
            >
              <p className="text-sm text-stone-500">
                {formatLongDate(entry.entryDate)} · {entry.entryTime}
              </p>
              <h2 className="font-medium text-stone-900">{entry.title ?? t("day.untitled")}</h2>
            </Link>
          </li>
        ))}
      </ul>

      {current?.pagination && <Pager pagination={current.pagination} onChange={goToPage} />}
    </section>
  );
}
