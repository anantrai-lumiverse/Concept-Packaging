/** Pack shapes the cursor swaps to for each industry. The box is CursorBox. */

function Label({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none">
      <rect width="20" height="15" rx="2" fill="#022b55" stroke="#fff" strokeWidth="1" />
      <path d="M8.5 3.5H4V10H8.5M11.5 10.8V3.5H16V7H11.5" stroke="#fff" strokeWidth="2.1" />
      <path d="M3 12.7H17" stroke="#7db2f0" strokeWidth="1.4" />
    </g>
  );
}

function Pack({ name, children }) {
  return (
    <svg className={`cp-cursor__img cp-pack cp-pack--${name}`} viewBox="0 0 64 68" aria-hidden="true" focusable="false">
      <g stroke="#3d2a14" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">{children}</g>
    </svg>
  );
}

const shine = { fill: 'none', stroke: '#fff', strokeWidth: 3, opacity: 0.55 };

export default function CursorPacks() {
  return (
    <>
      {/* Edible oil and liquids */}
      <Pack name="oil">
        <path d="M24 12H40V16C40 21 50 22 50 31V60Q50 65 45 65H19Q14 65 14 60V31C14 22 24 21 24 16Z" fill="#f4b81f" />
        <rect className="cp-lid" x="23" y="3" width="18" height="10" rx="2" fill="#2e8b57" />
        <path d="M20 32V56" {...shine} />
        <Label x={24} y={36} />
      </Pack>

      {/* Pharmaceuticals */}
      <Pack name="pharma">
        <rect x="13" y="17" width="38" height="48" rx="7" fill="#cfe6fb" />
        <g className="cp-lid">
          <rect x="16" y="4" width="32" height="14" rx="3" fill="#fff" />
          <path d="M24 7V14M32 7V14M40 7V14" strokeWidth="1.6" />
        </g>
        <path d="M29 23H35V28H40V34H35V39H29V34H24V28H29Z" fill="#1f9d63" stroke="none" />
        <path d="M19 25V56" {...shine} />
        <Label x={22} y={44} />
      </Pack>

      {/* Paints and chemicals */}
      <Pack name="paint">
        <path className="cp-lid" d="M11 20C11 -2 53 -2 53 20" fill="none" />
        <path d="M10 19H54L50 61Q49.5 65 45 65H19Q14.500 65 14 61Z" fill="#dfe4ea" />
        <ellipse cx="32" cy="19" rx="22" ry="6" fill="#1c6fd1" />
        <path d="M14 22Q17 36 21 29T28 25" fill="#1c6fd1" stroke="none" />
        <Label x={22} y={40} />
      </Pack>

      {/* FMCG and consumer goods */}
      <Pack name="pouch">
        <path d="M17 12H47L55 57Q56 65 47 65H17Q8 65 9 57Z" fill="#e2574c" />
        <path className="cp-lid" d="M14 4H50L47 12H17Z" fill="#e2574c" />
        <path d="M19 20 15 54" {...shine} />
        <Label x={22} y={32} />
      </Pack>

      {/* Food and beverage */}
      <Pack name="jar">
        <rect x="12" y="17" width="40" height="48" rx="10" fill="#f29a3a" />
        <rect className="cp-lid" x="17" y="5" width="30" height="13" rx="3" fill="#b8372b" />
        <path d="M19 27V54" {...shine} />
        <Label x={22} y={34} />
      </Pack>

      {/* Engineering and automotive */}
      <Pack name="crate">
        <rect x="7" y="12" width="50" height="44" rx="2" fill="#d9a566" />
        <path d="M7 22H57M7 46H57M9 46 55 22" fill="none" />
        <rect className="cp-lid" x="5" y="6" width="54" height="8" rx="2" fill="#aa7038" />
        <path d="M10 56V64H18V56M28 56V64H36V56M46 56V64H54V56" fill="#aa7038" />
        <Label x={22} y={26} />
      </Pack>
    </>
  );
}
