import { useState } from 'react';

// The README's "Measured, not promised" table, filterable by where each
// figure was measured. Every row is copied from the main repo's README;
// keep them in step with it.
type Where = 'Jetson' | 'Simulator';
interface Row { what: string; result: string; where: Where; note?: string }

const ROWS: Row[] = [
  { what: 'Naming the right object', result: '97.2% precision', where: 'Jetson', note: '299-frame identity set, on board' },
  { what: 'Deciding "is this it?" on arrival', result: '1.9 s', where: 'Jetson', note: '90th percentile, whole stack running' },
  { what: 'Looking at each camera frame', result: '61 ms', where: 'Jetson', note: 'typical (median)' },
  { what: 'Paid cloud calls', result: '765 → 6', where: 'Simulator', note: 'across 21 houses' },
  { what: 'Searching a house with no map until the target is reached', result: '99 of 100', where: 'Simulator', note: 'imported floor plans' },
  { what: 'Houses to test in', result: '4 + 1,000', where: 'Simulator', note: 'hand-built + imported' },
];

const FILTERS: Array<'All' | Where> = ['All', 'Jetson', 'Simulator'];

export default function Results() {
  const [filter, setFilter] = useState<'All' | Where>('All');
  const rows = filter === 'All' ? ROWS : ROWS.filter((r) => r.where === filter);
  return (
    <div className="results">
      <div className="filters" role="group" aria-label="Filter by where it was measured">
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === 'Jetson' ? 'On the robot’s computer' : f === 'Simulator' ? 'In the simulator' : 'All'}
          </button>
        ))}
      </div>
      <ul className="tiles">
        {rows.map((r) => (
          <li key={r.what} className="card tile">
            <span className={`pill ${r.where === 'Jetson' ? 'jetson' : 'sim'}`}>{r.where}</span>
            <strong className="big">{r.result}</strong>
            <span>{r.what}</span>
            {r.note && <span className="dim small">{r.note}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
