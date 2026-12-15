/** Small symbol beside the pack that says what a click will do. CSS shows one per state. */
const SYMBOLS = {
  image: 'M11.8 11.8 15 15M8.8 5a3.8 3.8 0 1 0 0 7.600 3.800 3.800 0 1 0 0-7.600M8.8 7.200v3.200M7.200 8.800h3.200',
  download: 'M10 4.500v8M6.500 9.500 10 13l3.500-3.500M6 15.500h8',
  call: 'M6.500 4.500 8.800 8 7.600 9.400q1.300 2.800 4 4l1.400-1.300 2.500 1.900-1.500 2q-6 .800-9.500-8.500Z',
  email: 'M4.500 6h11v8h-11ZM5 6.500 10 10.500l5-4',
  chat: 'M10 4.500a5.500 5.300 0 0 0-4.600 8.200L4.700 15.500l3-.800A5.500 5.300 0 1 0 10 4.500ZM7.500 10h.1M10 10h.1M12.500 10h.1',
  play: 'M7.500 5.500 14.500 10l-7 4.500Z',
  quote: 'M4.500 9.500 15.500 4.500 11.500 15.500 9.500 11ZM9.500 11l6-6.500',
  external: 'M7 13l6.500-6.500M8 6h6v6',
  busy: 'M10 4.500a5.500 5.500 0 1 1-5.500 5.500',
};

export default function CursorBadge() {
  return (
    <svg className="cp-cursor__badge" viewBox="0 0 20 20">
      <circle className="cp-badge__disc" cx="10" cy="10" r="9.5" />
      {Object.entries(SYMBOLS).map(([name, d]) => (
        <path key={name} className={`cp-badge__symbol cp-badge__symbol--${name}`} d={d} />
      ))}
    </svg>
  );
}
