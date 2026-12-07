// Thin line icons used across the app. Usage: <Icon name="heart" size={18} />
const PATHS = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  heart: <path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3.2 5 6.6 5c2 0 3.4 1.1 4.4 2.5C12 6.1 13.4 5 15.4 5c3.4 0 5.3 3.4 3.8 6.4C19 15.6 12 20 12 20Z" />,
  bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="1" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  arrowRight: <path d="M5 12h14m-5-5 5 5-5 5" />,
  arrowLeft: <path d="M19 12H5m5-5-5 5 5 5" />,
  arrowUpRight: <path d="M7 17 17 7M9 7h8v8" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  card: <><rect x="3" y="6" width="18" height="13" rx="1" /><path d="M3 10h18" /></>,
  cardOff: <><rect x="3" y="6" width="18" height="13" rx="1" /><path d="M3 10h18M4 4l16 17" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  gift: <><rect x="4" y="9" width="16" height="11" /><path d="M3 9h18M12 9v11M12 9S10 4 7.5 5.5 9 9 12 9Zm0 0s2-5 4.5-3.5S15 9 12 9Z" /></>,
  shield: <><path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
  truck: <><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17" r="1.5" /><circle cx="17" cy="17" r="1.5" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="1" /><path d="M16 8V4H4v12h4" /></>,
  leaf: <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Zm0 0 7-7" />,
  scissors: <><circle cx="6" cy="7" r="2.5" /><circle cx="6" cy="17" r="2.5" /><path d="m8 8.5 12 9M8 15.5l12-9" /></>,
  grid: <><rect x="3.5" y="3.5" width="8" height="8" rx=".5" /><rect x="13.5" y="3.5" width="7" height="5" rx=".5" /><rect x="13.5" y="10.5" width="7" height="10" rx=".5" /><rect x="3.5" y="13.5" width="8" height="7" rx=".5" /></>,
  gridView: <><rect x="4" y="4" width="6" height="6" rx=".7" /><rect x="14" y="4" width="6" height="6" rx=".7" /><rect x="4" y="14" width="6" height="6" rx=".7" /><rect x="14" y="14" width="6" height="6" rx=".7" /></>,
  receiptLong: <><path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
  inventory2: <><rect x="4" y="4" width="16" height="16" rx="1.5" /><path d="M4 9h16M9 9v3h6V9M8 16h2M14 16h2" /></>,
  barChart: <><path d="M4 20h16" /><rect x="5" y="11" width="3" height="7" rx=".5" /><rect x="10.5" y="6" width="3" height="12" rx=".5" /><rect x="16" y="9" width="3" height="9" rx=".5" /></>,
  tune: <><path d="M4 6h7M15 6h5M4 12h3M11 12h9M4 18h9M17 18h3" /><circle cx="13" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="15" cy="18" r="2" /></>,
  download: <><path d="M12 3v11m0 0 4-4m-4 4-4-4" /><path d="M5 16v4h14v-4" /></>,
  filter: <path d="M4 6h16M7 12h10M10 18h4" />,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
  menu: <><path d="M5 7h14M5 12h14M5 17h14" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.1.9-1.2 2.1-1.3-.5a7.8 7.8 0 0 1-1.4.8l-.2 1.4h-2.5l-.3-1.4a7.8 7.8 0 0 1-1.5-.8l-1.3.5-1.2-2.1 1.1-.9a7.5 7.5 0 0 1 0-1.7l-1.1-.9 1.2-2.1 1.3.5a7.8 7.8 0 0 1 1.5-.8l.3-1.4h2.5l.2 1.4a7.8 7.8 0 0 1 1.4.8l1.3-.5 1.2 2.1-1.1.9a7.5 7.5 0 0 1 0 1.7Z" transform="translate(-1 -1) scale(.94)" /></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
  plus: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>,
};

export default function Icon({ name, size = 20, strokeWidth = 1.5, className }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}
