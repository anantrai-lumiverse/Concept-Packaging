import { OFFICE_COUNTRIES } from '../data/offices';

// Repeated so one run is wider than the screen; the run is drawn twice so the loop has no gap.
const REPEATS = 3;

/** Country flags scrolling sideways. */
export default function FlagStrip({ compact = false }) {
  return (
    <div className={`cp-flags${compact ? ' cp-flags--compact' : ''}`}>
      <ul className="cp-flags__track">
        {Array.from({ length: REPEATS * 2 }, (_, run) =>
          OFFICE_COUNTRIES.map((c) => (
            <li key={`${run}-${c.name}`} className="cp-flags__item" aria-hidden={run > 0 || undefined}>
              {c.flag ? (
                <img src={c.flag} alt={c.name} title={c.name} width={90} height={60} />
              ) : (
                <span className="cp-flags__empty" role="img" aria-label={`${c.name} (to be added)`} />
              )}
            </li>
          )),
        )}
      </ul>
    </div>
  );
}
