import { useMemo, useState } from 'react';

export interface Entry { href: string; title: string; description: string; date: string; dateLabel: string; tags: string[] }

// The notebook index with a topic filter. Without JavaScript every entry
// still renders (the server-rendered HTML holds the full list).
export default function NotebookList({ entries }: { entries: Entry[] }) {
  const [tag, setTag] = useState<string | null>(null);
  const tags = useMemo(() => {
    const n = new Map<string, number>();
    entries.forEach((e) => e.tags.forEach((t) => n.set(t, (n.get(t) ?? 0) + 1)));
    return [...n.entries()].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).map(([t]) => t);
  }, [entries]);
  const shown = tag ? entries.filter((e) => e.tags.includes(tag)) : entries;
  return (
    <>
      {tags.length > 0 && (
        <div className="filters" role="group" aria-label="Filter by topic">
          <button type="button" aria-pressed={tag === null} onClick={() => setTag(null)}>All ({entries.length})</button>
          {tags.map((t) => (
            <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>{t}</button>
          ))}
        </div>
      )}
      <ul className="list">
        {shown.map((p) => (
          <li key={p.href}>
            <a className="card entry" href={p.href}>
              <span className="dim small"><time dateTime={p.date}>{p.dateLabel}</time>
                {p.tags.map((t) => <span key={t} className="pill">{t}</span>)}</span>
              <h2>{p.title}</h2>
              <p className="dim">{p.description}</p>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
