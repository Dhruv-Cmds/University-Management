import { useState } from "react";
import { useSearchParams } from "react-router";
import { ChevronLeft, ChevronRight, Plus, Search, Trash2 } from "lucide-react";
import { useData } from "../lib/data";
import { useToast } from "./Toast";
import { Alert, Button, Dialog, Field, IconButton, PageHeader } from "./ui";

const PAGE_SIZE = 20;

/**
 * List, search, create and delete for one collection.
 *
 * columns:    [{ label, render(item), className }]; the first is the row's title
 * fields:     [{ name, label, ...inputProps }]; `options` may be a function of the form values
 * describe:   item -> name used in messages and search
 * searchText: item -> extra text to match while searching
 */
export default function ResourcePage({
  collection, title, noun, description, columns, fields, describe,
  searchText = () => "", toBody = (values) => values, deleteNote,
  addLabel = `Add ${noun}`, canCreate, canDelete, blocked,
}) {
  const data = useData();
  const { items, status, error } = data[collection];
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [deleting, setDeleting] = useState(null);

  const creating = canCreate && !blocked && params.has("new");
  const openForm = () => setParams({ new: "1" });
  const closeForm = () => setParams({}, { replace: true });

  const needle = query.trim().toLowerCase();
  const matches = needle
    ? items.filter((i) => `${i.id} ${describe(i)} ${searchText(i)}`.toLowerCase().includes(needle))
    : items;
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const start = current * PAGE_SIZE;
  const rows = matches.slice(start, start + PAGE_SIZE);

  const addButton = canCreate && (
    <Button onClick={openForm} disabled={Boolean(blocked)}>
      <Plus className="size-4" aria-hidden />
      {addLabel}
    </Button>
  );

  return (
    <>
      <PageHeader title={title} description={description} action={addButton} />

      {status === "error" && (
        <div className="mb-4">
          <Alert>
            {error}{" "}
            <button type="button" onClick={() => data.reload([collection])} className="cursor-pointer font-semibold underline">
              Try again
            </button>
          </Alert>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted" aria-hidden />
            <input
              type="search"
              aria-label={`Search ${title.toLowerCase()}`}
              placeholder={`Search ${title.toLowerCase()}`}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              className="h-10 w-full rounded-lg border border-line pr-3 pl-9 text-base outline-none placeholder:text-muted focus:border-brand focus:ring-3 focus:ring-brand/15 sm:text-sm"
            />
          </div>
          {matches.length > 0 && (
            <div className="flex items-center gap-1 text-sm text-muted tabular-nums">
              <span className="px-2">
                {start + 1}–{start + rows.length} of {matches.length}
              </span>
              {pages > 1 && (
                <>
                  <IconButton label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)} className="hover:bg-canvas">
                    <ChevronLeft className="size-4" aria-hidden />
                  </IconButton>
                  <IconButton label="Next page" disabled={current === pages - 1} onClick={() => setPage(current + 1)} className="hover:bg-canvas">
                    <ChevronRight className="size-4" aria-hidden />
                  </IconButton>
                </>
              )}
            </div>
          )}
        </div>

        {rows.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                {columns.map((c) => (
                  <th key={c.label} scope="col" className={`px-4 py-3 font-medium ${c.className ?? ""}`}>
                    {c.label}
                  </th>
                ))}
                {canDelete && (
                  <th scope="col" className="w-14">
                    <span className="sr-only">Actions</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((item) => (
                <tr key={item.id} className="hover:bg-canvas/70">
                  {columns.map((c, i) => (
                    <td key={c.label} className={`px-4 py-3 wrap-anywhere ${i === 0 ? "font-medium" : "text-muted"} ${c.className ?? ""}`}>
                      {c.render(item)}
                    </td>
                  ))}
                  {canDelete && (
                    <td className="pr-2 text-right">
                      <IconButton
                        label={`Delete ${describe(item)}`}
                        onClick={() => setDeleting(item)}
                        className="text-muted hover:bg-danger-soft hover:text-danger"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </IconButton>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="px-4 py-16 text-center text-sm text-muted">
            {status === "loading" && "Loading…"}
            {status === "error" && `${title} couldn't be loaded.`}
            {status === "ready" &&
              (needle
                ? `Nothing matches “${query.trim()}”.`
                : blocked || `No ${title.toLowerCase()} yet.${canCreate ? ` Use “${addLabel}” to create the first one.` : ""}`)}
          </div>
        )}
      </div>

      {creating && (
        <CreateDialog
          title={addLabel}
          fields={fields}
          onClose={closeForm}
          onSubmit={(values) => data.create(collection, toBody(values))}
          describe={describe}
        />
      )}
      {deleting && (
        <DeleteDialog
          name={describe(deleting)}
          noun={noun}
          note={deleteNote?.(deleting)}
          onClose={() => setDeleting(null)}
          onConfirm={() => data.remove(collection, deleting.id)}
        />
      )}
    </>
  );
}

function CreateDialog({ title, fields, onClose, onSubmit, describe }) {
  const notify = useToast();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, ""])));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const trimmed = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
      const item = await onSubmit(trimmed);
      notify(`${describe(item)} added`);
      onClose();
    } catch (e) {
      setError(e);
      setBusy(false);
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <Alert>{error.message}</Alert>}
        {fields.map(({ options, ...field }) => (
          <Field
            key={field.name}
            required
            {...field}
            options={typeof options === "function" ? options(values) : options}
            value={values[field.name]}
            error={error?.fields[field.name]}
            onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
          />
        ))}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" busy={busy}>{title}</Button>
        </div>
      </form>
    </Dialog>
  );
}

function DeleteDialog({ name, noun, note, onClose, onConfirm }) {
  const notify = useToast();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      notify(`${name} deleted`);
      onClose();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <Dialog title={`Delete this ${noun}?`} onClose={onClose}>
      <div className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <p className="text-sm text-muted">
          <strong className="font-semibold text-ink">{name}</strong> will be permanently deleted.
          {note && ` ${note}`}
        </p>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" busy={busy} onClick={confirm}>Delete {noun}</Button>
        </div>
      </div>
    </Dialog>
  );
}
