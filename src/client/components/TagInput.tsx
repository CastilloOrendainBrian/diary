import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TagView } from "../../shared/entries";
import type { Pagination } from "../../shared/pagination";
import { tags as tagsApi } from "../services/endpoints";
import { useErrorText } from "../lib/use-error-text";
import { Pager } from "./Pager";
import { input } from "./ui";

const SUGGESTIONS_PER_PAGE = 8;

/** Text after the last comma: the tag currently being typed. */
export function currentFragment(value: string): string {
  return value.slice(value.lastIndexOf(",") + 1).trim();
}

/** Replaces the tag being typed with `name` and starts the next one. */
export function applySuggestion(value: string, name: string): string {
  const head = value.slice(0, value.lastIndexOf(",") + 1);
  return `${head ? `${head} ` : ""}${name}, `;
}

/**
 * Comma-separated tags with suggestions from the user's existing tags. Suggestions filter by
 * the tag being typed and are paged. Typing a name that does not exist creates it on save.
 */
export function TagInput({
  id,
  value,
  onChange,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  describedBy?: string;
}) {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const fragment = currentFragment(value);

  // Results are tagged with the filter and page they belong to, so a late response never shows elsewhere.
  const [loaded, setLoaded] = useState<{
    key: string;
    items?: TagView[];
    pagination?: Pagination;
    error?: string;
  } | null>(null);
  const key = `${fragment.toLowerCase()}\u0000${String(page)}`;

  useEffect(() => {
    if (!open) return;
    let active = true;
    const requestKey = `${fragment.toLowerCase()}\u0000${String(page)}`;
    // Short delay so that typing does not send one request per keystroke.
    const timer = setTimeout(() => {
      tagsApi
        .suggest(fragment, page, SUGGESTIONS_PER_PAGE)
        .then((result) => {
          if (active)
            setLoaded({ key: requestKey, items: result.tags, pagination: result.pagination });
        })
        .catch((loadError: unknown) => {
          if (active) setLoaded({ key: requestKey, error: errorText(loadError) });
        });
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, fragment, page, errorText]);

  const current = open && loaded?.key === key ? loaded : null;
  const alreadyListed = new Set(
    value
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter((tag) => tag.length > 0),
  );
  const items = (current?.items ?? []).filter((tag) => !alreadyListed.has(tag.name.toLowerCase()));
  const exactMatch = items.some((tag) => tag.name.toLowerCase() === fragment.toLowerCase());
  const canCreate =
    fragment.length > 0 && !exactMatch && !alreadyListed.has(fragment.toLowerCase());

  function pick(name: string) {
    onChange(applySuggestion(value, name));
    setPage(1);
  }

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        value={value}
        autoComplete="off"
        aria-describedby={describedBy}
        aria-expanded={open}
        aria-controls={`${id}-suggestions`}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
        onChange={(event) => {
          onChange(event.target.value);
          setPage(1);
          setOpen(true);
        }}
        className={input}
      />

      {open && (
        // Keep focus in the input while clicking the list, so onBlur does not close it first.
        <div
          id={`${id}-suggestions`}
          onMouseDown={(event) => event.preventDefault()}
          className="absolute left-0 right-0 top-full z-20 mt-1 space-y-2 rounded-xl border border-stone-200 bg-white p-2 shadow-lg"
        >
          <p className="px-2 text-xs font-medium uppercase text-stone-500">
            {t("entry.suggestionsTitle")}
          </p>

          {current?.error && <p className="px-2 text-sm text-red-700">{current.error}</p>}
          {!current && <p className="px-2 text-sm text-stone-500">{t("common.loading")}</p>}

          {current && (
            <ul className="max-h-60 overflow-y-auto">
              {canCreate && (
                <li>
                  <button
                    type="button"
                    onClick={() => pick(fragment)}
                    className="w-full rounded-lg px-2 py-1.5 text-left text-sm text-emerald-700 hover:bg-emerald-50"
                  >
                    {t("entry.useNewTag", { name: fragment })}
                  </button>
                </li>
              )}
              {items.map((tag) => (
                <li key={tag.id}>
                  <button
                    type="button"
                    onClick={() => pick(tag.name)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm text-stone-800 hover:bg-stone-100"
                  >
                    <span>#{tag.name}</span>
                    <span className="text-xs text-stone-500">{tag.entryCount}</span>
                  </button>
                </li>
              ))}
              {items.length === 0 && !canCreate && (
                <li className="px-2 py-1.5 text-sm text-stone-500">
                  {t("entry.noTagSuggestions")}
                </li>
              )}
            </ul>
          )}

          {current?.pagination && <Pager pagination={current.pagination} onChange={setPage} />}
        </div>
      )}
    </div>
  );
}
