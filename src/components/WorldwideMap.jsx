import { useEffect, useMemo, useRef, useState } from 'react';
import { feature } from 'topojson-client';
import { geoGraticule10, geoNaturalEarth1, geoOrthographic, geoPath } from 'd3-geo';
import worldAtlas from 'world-atlas/countries-110m.json';
import worldAtlas50 from 'world-atlas/countries-50m.json';
import activeCountries50m from '../data/activeCountries50m.json';
import { Globe, Map as MapIcon, Minus, Plane, Plus, RotateCcw } from 'lucide-react';
import {
  AFRICA_ISO_IDS,
  TRANSIT_ARCS,
  WORLDWIDE_HUBS,
  WORLDWIDE_REGIONS,
} from '../data/offices';
import '../styles/worldwide-map.css';

const MAP_W = 1240;
const MAP_H = 600;
const GLOBE_W = 1240;
const GLOBE_H = 600;

const COUNTRIES_FC_110 = feature(worldAtlas, worldAtlas.objects.countries);
const COUNTRIES_FC_50 = feature(worldAtlas50, worldAtlas50.objects.countries);
const GRATICULE = geoGraticule10();
const HUB_BY_ID = Object.fromEntries(WORLDWIDE_HUBS.map((h) => [h.id, h]));
const ACTIVE_ISO_SET = new Set(WORLDWIDE_HUBS.filter((h) => h.iso).map((h) => h.iso));
const ACTIVE_ISO_TO_HUB = Object.fromEntries(
  WORLDWIDE_HUBS.filter((h) => h.iso).map((h) => [h.iso, h]),
);

const isAfricaFeature = (f) =>
  AFRICA_ISO_IDS.has(String(f.id)) || f.properties?.name === 'Somaliland';

/** Build an elevated quadratic Bezier route arc + subtle ground shadow curve. */
function makeFlightCurve(fromPt, toPt, archFactor = -0.24) {
  const [x1, y1] = fromPt;
  const [x2, y2] = toPt;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  let nx = -dy / dist;
  let ny = dx / dist;
  if (ny > 0.1) {
    nx = -nx;
    ny = -ny;
  }
  const lift = Math.max(22, Math.min(98, dist * Math.abs(archFactor)));
  const cx = mx + nx * lift;
  const cy = my + ny * lift;
  const sx = mx + nx * lift * 0.22 + 2;
  const sy = my + ny * lift * 0.22 + 5;
  const midX = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
  const midY = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
  const angleDeg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return {
    d: `M ${x1.toFixed(1)},${y1.toFixed(1)} Q ${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`,
    shadowD: `M ${x1.toFixed(1)},${(y1 + 2.5).toFixed(1)} Q ${sx.toFixed(1)},${sy.toFixed(1)} ${x2.toFixed(1)},${(y2 + 2.5).toFixed(1)}`,
    mid: [midX, midY],
    angleDeg,
  };
}

/** Authentic 24-spoke Ashoka Chakra geometry centered at (cx, cy). */
function AshokaChakra({ cx, cy, r }) {
  const rOuter = r;
  const rInner = r * 0.86;
  const rHub = r * 0.2;
  const rMid = r * 0.47;
  const spokes = [];
  for (let i = 0; i < 24; i += 1) {
    const a = ((i * 15 - 90) * Math.PI) / 180;
    const aL = a - 0.052;
    const aR = a + 0.052;
    const pt = (rad, ang) => `${(cx + rad * Math.cos(ang)).toFixed(2)},${(cy + rad * Math.sin(ang)).toFixed(2)}`;
    spokes.push(
      <polygon
        key={`sp-${i}`}
        points={`${pt(rHub, a)} ${pt(rMid, aL)} ${pt(rInner, a)} ${pt(rMid, aR)}`}
        fill="#000080"
      />,
    );
    const ab = a + (7.5 * Math.PI) / 180;
    spokes.push(
      <circle
        key={`bd-${i}`}
        cx={(cx + (rInner - r * 0.015) * Math.cos(ab)).toFixed(2)}
        cy={(cy + (rInner - r * 0.015) * Math.sin(ab)).toFixed(2)}
        r={Math.max(0.28, r * 0.045).toFixed(2)}
        fill="#000080"
      />,
    );
  }
  return (
    <g>
      <circle cx={cx} cy={cy} r={rOuter} fill="none" stroke="#000080" strokeWidth={Math.max(0.75, r * 0.135)} />
      <circle cx={cx} cy={cy} r={rHub} fill="#000080" />
      {spokes}
    </g>
  );
}

/** Realistic satin-enamel vector flag patterns aligned tightly to each country's projected bounds. */
function FlagPattern({ id, hubId, bounds, filterId }) {
  const [[x0, y0], [x1, y1]] = bounds;
  const w = Math.max(12, x1 - x0);
  const h = Math.max(8, y1 - y0);

  return (
    <pattern id={id} patternUnits="userSpaceOnUse" x={x0} y={y0} width={w} height={h}>
      {hubId === 'india' && (
        <g filter={`url(#${filterId})`}>
          <rect x="0" y="0" width={w} height={h * 0.34} fill="#ea7718" />
          <rect x="0" y={h * 0.34} width={w} height={h * 0.32} fill="#edf1f5" />
          <rect x="0" y={h * 0.66} width={w} height={h * 0.35} fill="#167c10" />
          <AshokaChakra
            cx={w * 0.36}
            cy={h * 0.5}
            r={Math.max(6.2, Math.min(w, h) * 0.125)}
          />
        </g>
      )}
      {hubId === 'uae' && (
        <g filter={`url(#${filterId})`}>
          <rect x="0" y="0" width={w * 0.28} height={h} fill="#c0192b" />
          <rect x={w * 0.28} y="0" width={w * 0.73} height={h / 3} fill="#0b6e31" />
          <rect x={w * 0.28} y={h / 3} width={w * 0.73} height={h / 3} fill="#edf1f5" />
          <rect x={w * 0.28} y={(h * 2) / 3} width={w * 0.73} height={h / 3 + 1} fill="#151b23" />
        </g>
      )}
      {hubId === 'nepal' && (
        <g filter={`url(#${filterId})`}>
          <rect x="0" y="0" width={w} height={h} fill="#c81c3a" />
          <rect
            x="0"
            y="0"
            width={w}
            height={h}
            fill="none"
            stroke="#0b367d"
            strokeWidth={Math.max(1.3, Math.min(w, h) * 0.13)}
          />
          <circle cx={w * 0.36} cy={h * 0.38} r={Math.min(w, h) * 0.16} fill="#f1f5f9" />
          <circle cx={w * 0.36} cy={h * 0.31} r={Math.min(w, h) * 0.13} fill="#c81c3a" />
          <circle cx={w * 0.58} cy={h * 0.68} r={Math.min(w, h) * 0.17} fill="#f1f5f9" />
        </g>
      )}
      {hubId === 'bangladesh' && (
        <g filter={`url(#${filterId})`}>
          <rect x="0" y="0" width={w} height={h} fill="#07634a" />
          <circle cx={w * 0.45} cy={h * 0.5} r={Math.min(w, h) * 0.26} fill="#d63344" />
        </g>
      )}
      {hubId === 'south-africa' && (
        <g filter={`url(#${filterId})`}>
          <rect x="0" y="0" width={w} height={h * 0.5} fill="#cf3a33" />
          <rect x="0" y={h * 0.5} width={w} height={h * 0.51} fill="#0a2982" />
          <polygon points={`0,0 ${w * 0.42},${h * 0.5} 0,${h}`} fill="#151b23" />
          <polyline
            points={`0,0 ${w * 0.42},${h * 0.5} 0,${h}`}
            fill="none"
            stroke="#edf1f5"
            strokeWidth={h * 0.28}
            strokeLinejoin="miter"
          />
          <line x1={w * 0.4} y1={h * 0.5} x2={w} y2={h * 0.5} stroke="#edf1f5" strokeWidth={h * 0.28} />
          <polyline
            points={`0,0 ${w * 0.42},${h * 0.5} 0,${h}`}
            fill="none"
            stroke="#0b724b"
            strokeWidth={h * 0.17}
          />
          <line x1={w * 0.4} y1={h * 0.5} x2={w} y2={h * 0.5} stroke="#0b724b" strokeWidth={h * 0.17} />
          <polyline
            points={`0,${h * 0.14} ${w * 0.28},${h * 0.5} 0,${h * 0.86}`}
            fill="none"
            stroke="#e8aa1e"
            strokeWidth={h * 0.06}
          />
        </g>
      )}
    </pattern>
  );
}

/** Realistic swept-wing silver-white aircraft silhouette with soft wake & shadow (zero neon strobes). */
function FlyingPlane({ pathId, curve, dur, delay, size = 1, dimmed, reducedMotion }) {
  const s = size;
  const jetPaths = (
    <>
      {/* Subtle vapor wake */}
      <line x1={-19 * s} y1={-3.2 * s} x2={-4 * s} y2={-3.2 * s} stroke="rgba(226,238,250,0.34)" strokeWidth={0.7 * s} strokeLinecap="round" />
      <line x1={-19 * s} y1={3.2 * s} x2={-4 * s} y2={3.2 * s} stroke="rgba(226,238,250,0.34)" strokeWidth={0.7 * s} strokeLinecap="round" />
      {/* Realistic swept-wing airframe */}
      <path
        d={`M ${8.2 * s},0
            C ${8.2 * s},${0.98 * s} ${5.0 * s},${1.25 * s} ${2.1 * s},${1.18 * s}
            L ${-2.3 * s},${7.3 * s} L ${-3.9 * s},${6.9 * s} L ${-1.3 * s},${1.18 * s}
            L ${-5.6 * s},${0.98 * s} L ${-7.5 * s},${3.3 * s} L ${-8.5 * s},${3.1 * s}
            L ${-7.1 * s},${0.5 * s} L ${-8.2 * s},0
            L ${-7.1 * s},${-0.5 * s} L ${-8.5 * s},${-3.1 * s} L ${-7.5 * s},${-3.3 * s}
            L ${-5.6 * s},${-0.98 * s} L ${-1.3 * s},${-1.18 * s}
            L ${-3.9 * s},${-6.9 * s} L ${-2.3 * s},${-7.3 * s}
            L ${2.1 * s},${-1.18 * s}
            C ${5.0 * s},${-1.25 * s} ${8.2 * s},${-0.98 * s} ${8.2 * s},0 Z`}
        fill="#f1f5f9"
        stroke="#0b1d33"
        strokeWidth={0.55 * s}
        strokeLinejoin="round"
      />
      <circle cx={4.7 * s} cy={0} r={0.55 * s} fill="#1e293b" opacity="0.62" />
    </>
  );

  if (reducedMotion) {
    return (
      <g
        transform={`translate(${curve.mid[0].toFixed(1)}, ${curve.mid[1].toFixed(1)}) rotate(${curve.angleDeg.toFixed(1)})`}
        opacity={dimmed ? 0.14 : 0.92}
      >
        {jetPaths}
      </g>
    );
  }

  return (
    <g opacity={dimmed ? 0.12 : 0.96} style={{ transition: 'opacity 0.28s ease' }}>
      {/* Soft ground shadow tracking lower surface arc */}
      <ellipse rx={4.6 * s} ry={1.8 * s} fill="#020811" opacity="0.3">
        <animateMotion
          dur={`${dur}s`}
          begin={`${delay}s`}
          repeatCount="indefinite"
          rotate="auto"
          path={curve.shadowD}
        />
      </ellipse>
      {/* Aircraft climbing softly toward midpoint */}
      <g filter="url(#cp-ww-plane-shadow)">
        <animateMotion
          dur={`${dur}s`}
          begin={`${delay}s`}
          repeatCount="indefinite"
          rotate="auto"
        >
          <mpath href={`#${pathId}`} />
        </animateMotion>
        <g>
          <animateTransform
            attributeName="transform"
            type="scale"
            values="0.82;1.08;0.82"
            keyTimes="0;0.5;1"
            dur={`${dur}s`}
            begin={`${delay}s`}
            repeatCount="indefinite"
          />
          {jetPaths}
        </g>
      </g>
    </g>
  );
}

export default function WorldwideMap() {
  const sectionRef = useRef(null);
  const [entered, setEntered] = useState(false);
  const [selectedId, setSelectedId] = useState('india');
  const [hoveredId, setHoveredId] = useState(null);
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'globe'
  const [zoom, setZoom] = useState(1);

  const [globeRot, setGlobeRot] = useState(WORLDWIDE_REGIONS[0].globeRotate);
  const dragRef = useRef(null);

  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    if (reducedMotion) {
      setEntered(true);
      return;
    }
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setEntered(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          obs.disconnect();
        }
      },
      { threshold: 0.16 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reducedMotion]);

  const focusId = hoveredId || selectedId;

  // Map camera follows selected hub smoothly when clicked via dock or reset to full world
  const mapCamera = useMemo(() => {
    if (selectedId === 'uae') return WORLDWIDE_REGIONS.find((r) => r.id === 'middle-east').mapTransform;
    if (selectedId === 'nepal' || selectedId === 'bangladesh') {
      return WORLDWIDE_REGIONS.find((r) => r.id === 'south-asia').mapTransform;
    }
    if (selectedId === 'south-africa' || selectedId === 'pan-africa') {
      return WORLDWIDE_REGIONS.find((r) => r.id === 'africa').mapTransform;
    }
    return WORLDWIDE_REGIONS[0].mapTransform;
  }, [selectedId]);

  const activeGlobeScale = useMemo(() => {
    if (selectedId === 'uae') return 350;
    if (selectedId === 'nepal' || selectedId === 'bangladesh') return 365;
    if (selectedId === 'south-africa' || selectedId === 'pan-africa') return 305;
    return WORLDWIDE_REGIONS[0].globeScale;
  }, [selectedId]);

  // Unified 50m Natural Earth source for seamless engraved borders across India, Nepal, Bangladesh, UAE & ZA
  const mapGeo = useMemo(() => {
    const proj = geoNaturalEarth1()
      .center([50, 1.5])
      .scale(312)
      .translate([MAP_W * 0.5, MAP_H * 0.455]);
    const pathGen = geoPath(proj);
    const baseCountries = [];
    const africaCountries = [];
    const activeCountries = [];

    COUNTRIES_FC_50.features.forEach((f) => {
      const iso = String(f.id ?? '');
      const d = pathGen(f);
      if (!d) return;
      const hub = ACTIVE_ISO_TO_HUB[iso];
      if (hub) {
        activeCountries.push({
          hub,
          d,
          bounds: pathGen.bounds(f),
          anchor: proj(hub.pinLonLat || hub.lonLat),
        });
      } else if (isAfricaFeature(f)) {
        africaCountries.push({ id: iso || f.properties?.name, d });
      } else {
        baseCountries.push({ id: iso || f.properties?.name, d });
      }
    });

    const order = { 'south-africa': 1, india: 2, uae: 3, bangladesh: 4, nepal: 5 };
    activeCountries.sort((a, b) => (order[a.hub.id] || 0) - (order[b.hub.id] || 0));

    const arcs = TRANSIT_ARCS.map((arc) => {
      const from = HUB_BY_ID[arc.from];
      const to = HUB_BY_ID[arc.to];
      const p1 = proj(from.lonLat);
      const p2 = proj(to.pinLonLat || to.lonLat);
      const curve = makeFlightCurve(p1, p2, arc.arch ?? -0.24);
      return { ...arc, ...curve };
    });

    return {
      graticuleD: pathGen(GRATICULE),
      baseCountries,
      africaCountries,
      activeCountries,
      arcs,
      mumbaiPt: proj(HUB_BY_ID.india.lonLat),
      panAfricaPoint: proj(HUB_BY_ID['pan-africa'].lonLat),
    };
  }, []);

  // Interactive 3D Orthographic Globe (lightweight 110m base + 50m active for smooth 60fps dragging)
  const globeGeo = useMemo(() => {
    const rBase = activeGlobeScale * zoom;
    const proj = geoOrthographic()
      .scale(rBase)
      .translate([GLOBE_W * 0.5, GLOBE_H * 0.48])
      .rotate(globeRot)
      .clipAngle(90);
    const pathGen = geoPath(proj);

    const sphereD = pathGen({ type: 'Sphere' });
    const baseCountries = [];
    const africaCountries = [];
    const activeCountries = [];

    COUNTRIES_FC_110.features.forEach((f) => {
      const iso = String(f.id ?? '');
      if (ACTIVE_ISO_SET.has(iso)) return;
      const d = pathGen(f);
      if (!d) return;
      if (isAfricaFeature(f)) africaCountries.push({ id: iso || f.properties?.name, d });
      else baseCountries.push({ id: iso || f.properties?.name, d });
    });

    activeCountries50m.features.forEach((f) => {
      const iso = String(f.id ?? '');
      const hub = ACTIVE_ISO_TO_HUB[iso];
      const d = pathGen(f);
      if (!hub || !d) return;
      activeCountries.push({
        hub,
        d,
        bounds: pathGen.bounds(f),
        anchor: proj(hub.pinLonLat || hub.lonLat),
      });
    });

    const arcs = TRANSIT_ARCS.map((arc) => {
      const from = HUB_BY_ID[arc.from];
      const to = HUB_BY_ID[arc.to];
      const targetLL = to.pinLonLat || to.lonLat;
      const p1 = proj(from.lonLat);
      const p2 = proj(targetLL);
      const d = pathGen({ type: 'LineString', coordinates: [from.lonLat, targetLL] });
      if (!d || !p1 || !p2) return null;
      const curve = makeFlightCurve(p1, p2, arc.arch ?? -0.22);
      return { ...arc, d, curve };
    }).filter(Boolean);

    return {
      sphereD,
      cx: GLOBE_W * 0.5,
      cy: GLOBE_H * 0.48,
      r: rBase,
      graticuleD: pathGen(GRATICULE),
      baseCountries,
      africaCountries,
      activeCountries,
      arcs,
    };
  }, [globeRot, activeGlobeScale, zoom]);

  const handleSelectHub = (hub) => {
    if (hub.id === selectedId && hub.id !== 'india') {
      handleReset();
      return;
    }
    setSelectedId(hub.id);
    if (hub.id === 'india') {
      setZoom(1);
      setGlobeRot(WORLDWIDE_REGIONS[0].globeRotate);
    } else {
      setGlobeRot([-hub.lonLat[0], -Math.max(-35, Math.min(35, hub.lonLat[1])), 0]);
    }
  };

  const handleReset = () => {
    setSelectedId('india');
    setHoveredId(null);
    setZoom(1);
    setGlobeRot(WORLDWIDE_REGIONS[0].globeRotate);
  };

  const handleGlobeDown = (e) => {
    if (viewMode !== 'globe') return;
    dragRef.current = { x: e.clientX, y: e.clientY, rot: globeRot };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleGlobeMove = (e) => {
    if (!dragRef.current || viewMode !== 'globe') return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    const [r0, r1] = dragRef.current.rot;
    setGlobeRot([r0 + dx * 0.35, Math.max(-55, Math.min(55, r1 - dy * 0.35)), 0]);
  };

  const handleGlobeUp = () => {
    dragRef.current = null;
  };

  const isArcActive = (arc) => {
    if (hoveredId && hoveredId !== 'india') return arc.from === hoveredId || arc.to === hoveredId;
    if (selectedId && selectedId !== 'india') return arc.from === selectedId || arc.to === selectedId;
    return true;
  };

  const mapScale = mapCamera.scale * zoom;
  const mapTiltStyle = reducedMotion
    ? { transform: `scale(${mapScale}) translate(${mapCamera.x}px, ${mapCamera.y}px)` }
    : {
        transform: `rotateX(${selectedId === 'india' ? 8 : 4}deg) scale(${mapScale}) translate(${mapCamera.x}px, ${mapCamera.y}px)`,
      };

  return (
    <section
      ref={sectionRef}
      className="cp-ww"
      id="worldwide"
      aria-labelledby="home-offices-h"
    >
      <div className="cp-ww__inner">
        <header className="cp-ww__head">
          <span className="cp-ww__eyebrow">Worldwide</span>
          <h2 id="home-offices-h" className="cp-ww__title">Where we operate</h2>
        </header>

        <div className="cp-ww__stage">
          {/* Ultra-minimal floating right-side icon rail (Map/Globe + Zoom/Reset only) */}
          <div className="cp-ww__rail" role="toolbar" aria-label="Map view and zoom controls">
            <div className="cp-ww__rail-group" role="group" aria-label="View mode">
              <button
                type="button"
                className={`cp-ww__rail-btn${viewMode === 'map' ? ' is-active' : ''}`}
                aria-pressed={viewMode === 'map'}
                aria-label="Extruded Map view"
                title="Extruded Map"
                onClick={() => setViewMode('map')}
              >
                <MapIcon size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`cp-ww__rail-btn${viewMode === 'globe' ? ' is-active' : ''}`}
                aria-pressed={viewMode === 'globe'}
                aria-label="3D Globe view"
                title="3D Globe"
                onClick={() => setViewMode('globe')}
              >
                <Globe size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="cp-ww__rail-group" role="group" aria-label="Zoom controls">
              <button
                type="button"
                className="cp-ww__rail-btn"
                aria-label="Zoom in"
                title="Zoom in"
                onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.25).toFixed(2))))}
              >
                <Plus size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="cp-ww__rail-btn"
                aria-label="Zoom out"
                title="Zoom out"
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="cp-ww__rail-btn"
                aria-label="Reset view"
                title="Reset view"
                onClick={handleReset}
              >
                <RotateCcw size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className={`cp-ww__canvas${viewMode === 'globe' ? ' is-globe' : ''}`}
            onPointerDown={handleGlobeDown}
            onPointerMove={handleGlobeMove}
            onPointerUp={handleGlobeUp}
            onPointerCancel={handleGlobeUp}
          >
            {viewMode === 'map' ? (
              <div className="cp-ww__map-tilt" style={mapTiltStyle}>
                <svg
                  className="cp-ww__svg"
                  viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                  role="img"
                  aria-label="Architectural 3D extruded map showing Concept Packaging operations in India, UAE, landlocked Nepal, Bangladesh, South Africa, and regional Pan-Africa reach with cargo routes from Mumbai"
                >
                  <defs>
                    <filter id="cp-ww-satin">
                      <feColorMatrix type="saturate" values="0.88" />
                    </filter>
                    {/* Soft ambient occlusion contact shadow (top-left studio key light) */}
                    <filter id="cp-ww-shadow" x="-24%" y="-24%" width="148%" height="162%">
                      <feDropShadow dx="1.5" dy="5" stdDeviation="4" floodColor="#010712" floodOpacity="0.58" />
                    </filter>
                    <filter id="cp-ww-shadow-micro" x="-28%" y="-28%" width="156%" height="172%">
                      <feDropShadow dx="0.8" dy="3" stdDeviation="2.4" floodColor="#010712" floodOpacity="0.48" />
                    </filter>
                    <filter id="cp-ww-plane-shadow" x="-80%" y="-80%" width="260%" height="260%">
                      <feDropShadow dx="0" dy="2" stdDeviation="1.4" floodColor="#020916" floodOpacity="0.62" />
                    </filter>
                    {/* Subtle directional sunlight sheen over raised enamel tiles */}
                    <linearGradient id="cp-ww-cap-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
                      <stop offset="48%" stopColor="#ffffff" stopOpacity="0.01" />
                      <stop offset="100%" stopColor="#020e1e" stopOpacity="0.18" />
                    </linearGradient>
                    {/* Matte studio slate terrain gradient */}
                    <linearGradient id="cp-ww-land-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#2c4969" />
                      <stop offset="100%" stopColor="#1b324c" />
                    </linearGradient>
                    {/* Quiet architectural brass/ochre fill for Pan-Africa (zero zebra flicker) */}
                    <linearGradient id="cp-ww-africa-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#6a5838" stopOpacity="0.72" />
                      <stop offset="100%" stopColor="#3c3424" stopOpacity="0.78" />
                    </linearGradient>
                    {mapGeo.activeCountries.map((c) => (
                      <FlagPattern
                        key={c.hub.id}
                        id={`cp-flag-${c.hub.id}`}
                        hubId={c.hub.id}
                        bounds={c.bounds}
                        filterId="cp-ww-satin"
                      />
                    ))}
                    {mapGeo.arcs.map((arc) => (
                      <path key={`pdef-${arc.id}`} id={`cp-arc-path-${arc.id}`} d={arc.d} />
                    ))}
                  </defs>

                  {/* Whisper-quiet graticule */}
                  <path d={mapGeo.graticuleD} className="cp-ww__graticule" />

                  {/* Unified deep 3D sculpted landmass slab underneath all countries */}
                  <g pointerEvents="none" filter="url(#cp-ww-shadow)">
                    {[7, 5.5, 4, 2.5, 1.2].map((off) => (
                      <g
                        key={`slab-${off}`}
                        transform={`translate(${(off * 0.34).toFixed(2)}, ${(off * 1.15).toFixed(2)})`}
                        fill={`rgb(${Math.round(6 + (7 - off) * 2.2)}, ${Math.round(18 + (7 - off) * 3.1)}, ${Math.round(36 + (7 - off) * 4.2)})`}
                      >
                        {mapGeo.baseCountries.map((c) => (
                          <path key={`sb-${c.id}`} d={c.d} />
                        ))}
                        {mapGeo.africaCountries.map((c) => (
                          <path key={`sa-${c.id}`} d={c.d} />
                        ))}
                      </g>
                    ))}
                  </g>

                  {/* Flat matte physical landmass base sitting cleanly on the slab */}
                  <g>
                    {mapGeo.baseCountries.map((c) => (
                      <path key={c.id} d={c.d} fill="url(#cp-ww-land-grad)" className="cp-ww__country-base" />
                    ))}
                  </g>

                  {/* Quiet matte brass Pan-Africa reach (excludes South Africa) */}
                  <g
                    onClick={() => handleSelectHub(HUB_BY_ID['pan-africa'])}
                    onMouseEnter={() => setHoveredId('pan-africa')}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    {mapGeo.africaCountries.map((c) => (
                      <path
                        key={c.id}
                        d={c.d}
                        fill="url(#cp-ww-africa-grad)"
                        className={`cp-ww__country-africa${
                          focusId === 'pan-africa' ? ' is-highlighted' : ''
                        }`}
                      />
                    ))}
                  </g>

                  {/* Delicate great-circle cargo routes + soft gliding streak */}
                  <g pointerEvents="none">
                    {mapGeo.arcs.map((arc) => {
                      const active = isArcActive(arc);
                      const dimmed = Boolean((hoveredId || selectedId !== 'india') && !active);
                      return (
                        <g key={arc.id}>
                          <path
                            d={arc.d}
                            className={`cp-ww__arc-base${arc.regional ? ' is-regional' : ''}${arc.landlocked ? ' is-landlocked' : ''}${dimmed ? ' is-dimmed' : ''}`}
                          />
                          <path
                            d={arc.d}
                            className={`cp-ww__arc-pulse${arc.regional ? ' is-regional' : ''}${dimmed ? ' is-dimmed' : ''}`}
                          />
                        </g>
                      );
                    })}
                  </g>

                  {/* Pass 1: Unified active-country side walls drawn UNDERNEATH all flag tops so Nepal/Bangladesh never overlap India */}
                  <g
                    className={`cp-ww__terrace-walls${entered ? ' is-entered' : ' is-pending'}`}
                    filter="url(#cp-ww-shadow-micro)"
                    pointerEvents="none"
                  >
                    {[5.4, 4.2, 3.0, 1.9, 0.9].map((off) => {
                      const shade = Math.round(10 + (5.4 - off) * 5.2);
                      return (
                        <g
                          key={`aw-${off}`}
                          transform={`translate(${(off * 0.28).toFixed(2)}, ${(off * 0.95).toFixed(2)})`}
                          fill={`rgb(${shade}, ${shade + 20}, ${shade + 44})`}
                          stroke={`rgb(${shade + 2}, ${shade + 22}, ${shade + 46})`}
                          strokeWidth="0.3"
                          strokeLinejoin="round"
                        >
                          {mapGeo.activeCountries.map(({ hub, d }) => (
                            <path key={`w-${hub.id}`} d={d} />
                          ))}
                        </g>
                      );
                    })}
                  </g>

                  {/* Pass 2: Flush satin-enamel flag caps sharing exact 50m seams with zero overlap */}
                  <g>
                    {mapGeo.activeCountries.map(({ hub, d, anchor }, idx) => {
                      const isActive = focusId === hub.id;
                      return (
                        <g
                          key={hub.id}
                          className={`cp-ww__extrude${isActive ? ' is-active' : ''}${
                            entered ? ' is-entered' : ' is-pending'
                          }`}
                          style={{ animationDelay: `${idx * 65}ms` }}
                          onClick={() => handleSelectHub(hub)}
                          onMouseEnter={() => setHoveredId(hub.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          role="button"
                          tabIndex={0}
                          aria-label={`${hub.name}: ${hub.role}`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectHub(hub);
                            }
                          }}
                        >
                          <path d={d} fill={`url(#cp-flag-${hub.id})`} />
                          <path d={d} fill="url(#cp-ww-cap-sheen)" pointerEvents="none" />
                          <path d={d} className="cp-ww__cap-rim" />

                          {anchor && (
                            <circle cx={anchor[0]} cy={anchor[1]} r="22" fill="transparent" />
                          )}
                        </g>
                      );
                    })}
                  </g>

                  {/* Smooth realistic aircraft gliding from Mumbai HQ */}
                  <g pointerEvents="none">
                    {mapGeo.arcs.map((arc) => {
                      const active = isArcActive(arc);
                      const dimmed = Boolean((hoveredId || selectedId !== 'india') && !active);
                      return (
                        <FlyingPlane
                          key={`jet-${arc.id}`}
                          pathId={`cp-arc-path-${arc.id}`}
                          curve={arc}
                          dur={arc.dur}
                          delay={arc.delay}
                          size={arc.landlocked ? 1.0 : 0.92}
                          dimmed={dimmed}
                          reducedMotion={reducedMotion}
                        />
                      );
                    })}
                  </g>

                  {/* Clean Mumbai HQ origin dot */}
                  {mapGeo.mumbaiPt && (
                    <g pointerEvents="none">
                      <circle cx={mapGeo.mumbaiPt[0]} cy={mapGeo.mumbaiPt[1]} r="4.5" className="cp-ww__pin-ring" />
                      <circle cx={mapGeo.mumbaiPt[0]} cy={mapGeo.mumbaiPt[1]} r="3.6" fill="#16a34a" stroke="#f8fafc" strokeWidth="1.25" />
                    </g>
                  )}

                  {/* Clean hairline callouts (zero bulky icons or heavy glow) */}
                  <g>
                    {mapGeo.activeCountries.map(({ hub, anchor }) => {
                      if (!anchor) return null;
                      const [ox, oy] = hub.calloutOffset;
                      const lx = anchor[0] + ox;
                      const ly = anchor[1] + oy;
                      const midX = anchor[0] + ox * 0.45;
                      const isActive = focusId === hub.id;
                      const labelText = hub.id === 'india' ? 'Mumbai HQ' : hub.shortName;
                      const tagW = Math.max(58, labelText.length * 6.8 + 20);
                      const tagX = ox < 0 ? lx - tagW : lx;
                      return (
                        <g
                          key={`call-${hub.id}`}
                          className={`cp-ww__tag${isActive ? ' is-active' : ''}`}
                          onClick={() => handleSelectHub(hub)}
                          onMouseEnter={() => setHoveredId(hub.id)}
                          onMouseLeave={() => setHoveredId(null)}
                        >
                          <polyline
                            points={`${anchor[0]},${anchor[1]} ${midX},${ly} ${lx},${ly}`}
                            className={`cp-ww__leader${isActive ? ' is-active' : ''}`}
                          />
                          {hub.id !== 'india' && (
                            <circle cx={anchor[0]} cy={anchor[1]} r="2.2" fill={isActive ? '#4ade80' : '#f8fafc'} stroke="#0b1d33" strokeWidth="0.8" />
                          )}
                          <rect
                            x={tagX}
                            y={ly - 10.5}
                            width={tagW}
                            height={21}
                            rx="4"
                            className="cp-ww__tag-bg"
                          />
                          <text x={tagX + tagW / 2} y={ly + 3.4} textAnchor="middle" className="cp-ww__tag-text">
                            {labelText}
                          </text>
                        </g>
                      );
                    })}

                    {/* Pan-Africa muted brass marker */}
                    {mapGeo.panAfricaPoint && (
                      <g
                        className={`cp-ww__tag${focusId === 'pan-africa' ? ' is-active' : ''}`}
                        onClick={() => handleSelectHub(HUB_BY_ID['pan-africa'])}
                        onMouseEnter={() => setHoveredId('pan-africa')}
                        onMouseLeave={() => setHoveredId(null)}
                      >
                        <circle
                          cx={mapGeo.panAfricaPoint[0]}
                          cy={mapGeo.panAfricaPoint[1]}
                          r="3.2"
                          fill="#d9a644"
                          stroke="#0b1d33"
                          strokeWidth="1"
                        />
                        <rect
                          x={mapGeo.panAfricaPoint[0] - 40}
                          y={mapGeo.panAfricaPoint[1] - 26}
                          width={80}
                          height={20}
                          rx="4"
                          fill="rgba(7, 22, 40, 0.86)"
                          stroke="rgba(217, 166, 68, 0.55)"
                          strokeWidth="0.75"
                        />
                        <text
                          x={mapGeo.panAfricaPoint[0]}
                          y={mapGeo.panAfricaPoint[1] - 12.6}
                          textAnchor="middle"
                          fill="#f3dcab"
                          fontSize="9.2"
                          fontWeight="600"
                          letterSpacing="0.06em"
                        >
                          PAN-AFRICA
                        </text>
                      </g>
                    )}
                  </g>
                </svg>
              </div>
            ) : (
              /* Studio-lit Realistic 3D Orthographic Globe */
              <svg
                className="cp-ww__svg"
                viewBox={`0 0 ${GLOBE_W} ${GLOBE_H}`}
                role="img"
                aria-label="Interactive 3D globe showing Concept Packaging markets and cargo routes from Mumbai"
              >
                <defs>
                  {/* Physically lit marine-blue ocean sphere */}
                  <radialGradient id="cp-globe-ocean" cx="34%" cy="28%" r="72%">
                    <stop offset="0%" stopColor="#215e9c" />
                    <stop offset="46%" stopColor="#0d3560" />
                    <stop offset="86%" stopColor="#051a34" />
                    <stop offset="100%" stopColor="#020c1a" />
                  </radialGradient>
                  {/* Subtle crescent shadow on lower-right night limb for genuine 3D sphericity */}
                  <radialGradient id="cp-globe-shade" cx="32%" cy="26%" r="78%">
                    <stop offset="56%" stopColor="#000914" stopOpacity="0" />
                    <stop offset="100%" stopColor="#000712" stopOpacity="0.58" />
                  </radialGradient>
                  {/* Soft restrained atmospheric edge limb (not neon) */}
                  <radialGradient id="cp-globe-atmos" cx="50%" cy="50%" r="50%">
                    <stop offset="82%" stopColor="#93c5fd" stopOpacity="0" />
                    <stop offset="94%" stopColor="#93c5fd" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#93c5fd" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="cp-ww-africa-grad-g" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6a5838" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#3c3424" stopOpacity="0.78" />
                  </linearGradient>
                  <filter id="cp-ww-satin-g">
                    <feColorMatrix type="saturate" values="0.88" />
                  </filter>
                  <filter id="cp-ww-plane-shadow" x="-80%" y="-80%" width="260%" height="260%">
                    <feDropShadow dx="0" dy="2" stdDeviation="1.3" floodColor="#020811" floodOpacity="0.62" />
                  </filter>
                  {globeGeo.activeCountries.map((c) => (
                    <FlagPattern
                      key={c.hub.id}
                      id={`cp-gflag-${c.hub.id}`}
                      hubId={c.hub.id}
                      bounds={c.bounds}
                      filterId="cp-ww-satin-g"
                    />
                  ))}
                  {globeGeo.arcs.map((arc) => (
                    <path key={`gpdef-${arc.id}`} id={`cp-garc-path-${arc.id}`} d={arc.curve.d} />
                  ))}
                </defs>

                {/* Soft outer horizon airglow */}
                <circle cx={globeGeo.cx} cy={globeGeo.cy} r={globeGeo.r * 1.1} fill="url(#cp-globe-atmos)" pointerEvents="none" />

                <path
                  d={globeGeo.sphereD}
                  fill="url(#cp-globe-ocean)"
                  stroke="rgba(186, 214, 247, 0.34)"
                  strokeWidth="0.9"
                />
                <path d={globeGeo.graticuleD} className="cp-ww__graticule" />
                {globeGeo.baseCountries.map((c) => (
                  <path key={c.id} d={c.d} fill="#254261" className="cp-ww__country-base" />
                ))}
                {globeGeo.africaCountries.map((c) => (
                  <path
                    key={c.id}
                    d={c.d}
                    fill="url(#cp-ww-africa-grad-g)"
                    className={`cp-ww__country-africa${focusId === 'pan-africa' ? ' is-highlighted' : ''}`}
                    onClick={() => handleSelectHub(HUB_BY_ID['pan-africa'])}
                  />
                ))}
                {globeGeo.activeCountries.map(({ hub, d, anchor }) => (
                  <g
                    key={hub.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleSelectHub(hub)}
                    onMouseEnter={() => setHoveredId(hub.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <path
                      d={d}
                      fill={`url(#cp-gflag-${hub.id})`}
                      stroke={focusId === hub.id ? '#e2f8ea' : 'rgba(255,255,255,0.62)'}
                      strokeWidth={focusId === hub.id ? 1.0 : 0.65}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                    {anchor && (
                      <circle cx={anchor[0]} cy={anchor[1]} r="2.6" fill={focusId === hub.id ? '#4ade80' : '#f8fafc'} stroke="#0b1d33" strokeWidth="0.9" pointerEvents="none" />
                    )}
                  </g>
                ))}
                {globeGeo.arcs.map((arc) => (
                  <g key={arc.id} pointerEvents="none">
                    <path d={arc.curve.d} className={`cp-ww__arc-base${arc.regional ? ' is-regional' : ''}${arc.landlocked ? ' is-landlocked' : ''}`} />
                    <path d={arc.curve.d} className={`cp-ww__arc-pulse${arc.regional ? ' is-regional' : ''}`} />
                    <FlyingPlane
                      pathId={`cp-garc-path-${arc.id}`}
                      curve={arc.curve}
                      dur={arc.dur}
                      delay={arc.delay}
                      size={0.95}
                      dimmed={false}
                      reducedMotion={reducedMotion}
                    />
                  </g>
                ))}
                {/* Realistic 3D terminator shadow overlay */}
                <path d={globeGeo.sphereD} fill="url(#cp-globe-shade)" pointerEvents="none" />
              </svg>
            )}
          </div>

          {/* Quiet unboxed legend line */}
          <div className="cp-ww__legend" aria-hidden="true">
            <span><i className="cp-ww__dot" /> Active Country</span>
            <span><i className="cp-ww__dot is-amber" /> Pan-Africa Reach</span>
            <span><Plane size={11} className="cp-ww__legend-plane" /> Cargo from Mumbai</span>
          </div>

          {viewMode === 'globe' && (
            <span className="cp-ww__drag-hint" aria-hidden="true">Drag to rotate</span>
          )}
        </div>
      </div>
    </section>
  );
}
