import { Link } from 'react-router-dom';
import catalogue from '../data/catalogue.json';
import MediaImage from './MediaImage';

// Which machine family carries out each step named in the catalogue's line sequences.
const STEP_MACHINE = {
  Erect: 'carton-erectors',
  Pack: 'case-packers',
  Seal: 'carton-sealers',
  Wrap: 'shrink-wrapping',
  Check: 'checkweighers',
  Code: 'inkjet-printers',
  Convey: 'conveyor-systems',
  Palletize: 'palletizers',
  Unscramble: 'liquid-filling-systems',
  Rinse: 'liquid-filling-systems',
  Fill: 'liquid-filling-systems',
  Blister: 'pharmaceutical-machines',
  Carton: 'pharmaceutical-machines',
  Strap: 'strapping-machines',
  'Stretch wrap': 'stretch-wrappers',
  Load: 'telescopic-conveyors',
};

/** The line sequence as numbered machine cards, in order, across the full width. */
export default function LineFlow({ steps }) {
  return (
    <ol className="cp-flow">
      {steps.map((step, i) => {
        const machine = catalogue.products.find((p) => p.slug === STEP_MACHINE[step]);
        return (
          <li key={step} className="cp-flow__step">
            <span className="cp-flow__head">
              <span className="cp-flow__num">{String(i + 1).padStart(2, '0')}</span>
              {step}
            </span>
            {machine && (
              <Link className="cp-flow__card" to={`/products/${machine.slug}/`}>
                <MediaImage anchor={machine.anchor} ratioClass="cp-media--4x3" alt="" />
                <span className="cp-flow__name">{machine.name} &rarr;</span>
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}
