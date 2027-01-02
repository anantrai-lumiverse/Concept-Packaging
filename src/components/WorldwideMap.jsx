import { useMemo } from 'react';
import { feature } from 'topojson-client';
import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import worldAtlas from 'world-atlas/countries-110m.json';
import indiaOfficial from '../data/indiaOfficial.json';
import { AFRICA_ISO_IDS, WORLDWIDE_HUBS } from '../data/offices';
import '../styles/worldwide-map.css';

const MAP_W = 1120;
const MAP_H = 520;
const COUNTRIES_FC = feature(worldAtlas, worldAtlas.objects.countries);
const GRATICULE = geoGraticule10();

const isAfricaFeature = (f) =>
  AFRICA_ISO_IDS.has(String(f.id)) || f.properties?.name === 'Somaliland';

// Clean, full-world operating markers (simple static dots, no flying planes)
const MARKERS = [
  { id: 'india', label: 'Mumbai HQ', lonLat: [72.87, 19.04], offset: [-14, 20], anchor: 'end', primary: true },
  { id: 'uae', label: 'UAE', lonLat: [54.6, 24.1], offset: [-10, -10], anchor: 'end' },
  { id: 'nepal', label: 'Nepal', lonLat: [84.1, 28.3], offset: [8, -12], anchor: 'start' },
  { id: 'bangladesh', label: 'Bangladesh', lonLat: [90.35, 23.7], offset: [12, 8], anchor: 'start' },
  { id: 'pan-africa', label: 'Africa', lonLat: [20.5, 4.5], offset: [0, -12], anchor: 'middle', regional: true },
  { id: 'south-africa', label: 'South Africa', lonLat: [25.0, -29.0], offset: [12, 5], anchor: 'start' },
];

export default function WorldwideMap() {
  const mapGeo = useMemo(() => {
    const proj = geoNaturalEarth1().fitExtent(
      [[18, 12], [MAP_W - 18, MAP_H - 12]],
      { type: 'Sphere' },
    );
    const pathGen = geoPath(proj);
    const baseCountries = [];
    const africaCountries = [];
    const activeIds = new Set(WORLDWIDE_HUBS.filter((h) => h.iso && h.iso !== '356').map((h) => h.iso));
    const highlightCountries = [];

    COUNTRIES_FC.features.forEach((f) => {
      const iso = String(f.id ?? '');
      if (iso === '356' || iso === '010' || f.properties?.name === 'Siachen Glacier') return;
      const d = pathGen(f);
      if (!d) return;
      if (activeIds.has(iso)) {
        highlightCountries.push({ id: iso, d });
      } else if (isAfricaFeature(f)) {
        africaCountries.push({ id: iso || f.properties?.name, d });
      } else {
        baseCountries.push({ id: iso || f.properties?.name, d });
      }
    });

    const indiaD = pathGen(indiaOfficial);
    const dots = MARKERS.map((m) => {
      const pt = proj(m.lonLat);
      return pt ? { ...m, x: pt[0], y: pt[1] } : null;
    }).filter(Boolean);

    return {
      sphereD: pathGen({ type: 'Sphere' }),
      graticuleD: pathGen(GRATICULE),
      baseCountries,
      africaCountries,
      highlightCountries,
      indiaD,
      dots,
    };
  }, []);

  return (
    <div className="cp-ww" id="worldwide" aria-label="Global reach map">
      <div className="cp-ww__frame">
        <svg
          className="cp-ww__svg"
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          role="img"
          aria-label="World map showing Concept Packaging headquartered in Mumbai, India with export installations in Nepal, Bangladesh, UAE, South Africa, and across Africa"
        >
          <path d={mapGeo.sphereD} className="cp-ww__ocean" />
          <path d={mapGeo.graticuleD} className="cp-ww__graticule" />

          <g>
            {mapGeo.baseCountries.map((c) => (
              <path key={c.id} d={c.d} className="cp-ww__country-base" />
            ))}
          </g>

          <g>
            {mapGeo.africaCountries.map((c) => (
              <path key={c.id} d={c.d} className="cp-ww__country-africa" />
            ))}
          </g>

          <g>
            {mapGeo.highlightCountries.map((c) => (
              <path key={c.id} d={c.d} className="cp-ww__country-active" />
            ))}
            {mapGeo.indiaD && <path d={mapGeo.indiaD} className="cp-ww__country-india" />}
          </g>

          <g pointerEvents="none">
            {mapGeo.dots.map((d) => {
              const r = d.primary ? 6 : 4.6;
              return (
                <g key={d.id}>
                  <circle
                    cx={d.x}
                    cy={d.y}
                    r={r}
                    className={`cp-ww__dot-pin${d.primary ? ' is-primary' : ''}${d.regional ? ' is-regional' : ''}`}
                  />
                  <text
                    x={d.x + d.offset[0]}
                    y={d.y + d.offset[1]}
                    textAnchor={d.anchor}
                    className={`cp-ww__label${d.primary ? ' is-primary' : ''}`}
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="cp-ww__legend" aria-hidden="true">
        <span><i className="cp-ww__swatch is-hq" /> Head Office &amp; Works (India)</span>
        <span><i className="cp-ww__swatch is-market" /> Key Export Markets</span>
        <span><i className="cp-ww__swatch is-region" /> Regional Africa Reach</span>
      </div>
    </div>
  );
}
