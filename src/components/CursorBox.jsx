/** The cursor's cardboard box. Inline so the flaps can be animated. */
export default function CursorBox() {
  return (
    <svg className="cp-cursor__img cp-pack cp-pack--box" viewBox="0 0 64 68" aria-hidden="true" focusable="false">
      {/* faces */}
      <g stroke="#6b4320" strokeWidth="2.6" strokeLinejoin="round">
        <path d="M32 12 58 25 32 38 6 25Z" fill="#e8bd83" />
        <path d="M6 25 32 38V64L6 51Z" fill="#c98f52" />
        <path d="M58 25 32 38V64L58 51Z" fill="#aa7038" />
      </g>

      {/* taped lid, hidden while open */}
      <g className="cp-box__lid">
        <path d="M15.5 20.2 22.5 16.7 48.5 29.7 41.5 33.2Z" fill="#f6dcae" />
        <path d="M41.5 33.2 48.5 29.7V36L45 35.5 41.5 39Z" fill="#d9ab6c" />
        <path d="M19 18.5 45 31.5" fill="none" stroke="#8a5a2c" strokeWidth="1.2" />
      </g>

      {/* inside and flaps, shown while open */}
      <path className="cp-box__inside" d="M32 15 52 25 32 35 12 25Z" fill="#5a3617" />
      <g stroke="#6b4320" strokeWidth="2.2" strokeLinejoin="round" fill="#e8bd83">
        <path className="cp-box__flap cp-box__flap--left" d="M6 25 32 12 23 3 1 14Z" />
        <path className="cp-box__flap cp-box__flap--right" d="M58 25 32 12 41 3 63 14Z" />
      </g>

      {/* this-way-up mark */}
      <path
        d="M14 47V39M11.5 41.5 14 38.5 16.5 41.5M22 51V43M19.5 45.5 22 42.5 24.5 45.5"
        fill="none"
        stroke="#6b4320"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Concept Packaging label */}
      <g transform="matrix(1 -0.5 0 1 35 40.5)">
        <rect width="20" height="15" rx="1.5" fill="#022b55" stroke="#fff" strokeWidth="1" />
        <path d="M8.5 3.5H4V10H8.5M11.5 10.8V3.5H16V7H11.5" fill="none" stroke="#fff" strokeWidth="2.1" />
        <path d="M3 12.7H17" stroke="#7db2f0" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
