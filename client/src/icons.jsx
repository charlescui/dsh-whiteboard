import { createElement as h, Fragment } from 'react';

const P = {
  select: <path d="M5.5 3.5 18.5 11l-5.4 1.7L15.6 20l-2.4 1.1-2.5-7.2-4.5 3.6L5.5 3.5Z" />,
  hand: <><path d="M8.5 11V5.8a1.4 1.4 0 0 1 2.8 0V10" /><path d="M11.3 10V4.6a1.4 1.4 0 0 1 2.8 0V10" /><path d="M14.1 10V5.6a1.4 1.4 0 0 1 2.8 0v6.9c0 4-2.6 6.5-5.9 6.5-2.7 0-4.3-1.3-5.8-3.7l-2-3.6a1.5 1.5 0 0 1 2.4-1.7l1.7 1.7V9.5a1.4 1.4 0 0 1 2.8 0V12" /></>,
  text: <><path d="M5 6V4h14v2M12 4v16M8.5 20h7" /></>,
  sticky: <><path d="M5 4h14v10l-5 6H5V4Z" /><path d="M14 20v-6h5" /></>,
  rect: <rect x="3.5" y="5" width="17" height="14" rx="2.5" />,
  ellipse: <ellipse cx="12" cy="12" rx="8.5" ry="6.8" />,
  diamond: <path d="m12 3 9 9-9 9-9-9 9-9Z" />,
  arrow: <><path d="M4 18 19 5" /><path d="M12.5 5H19v6.5" /></>,
  line: <path d="M4.5 18.5 19.5 5.5" />,
  pen: <><path d="m4 20 4.2-1 10.5-10.5a2.2 2.2 0 0 0-3.1-3.1L5 15.9 4 20Z" /><path d="m14 6.5 3.5 3.5" /></>,
  eraser: <><path d="m8.2 19-4.3-4.3a1.5 1.5 0 0 1 0-2.1l8-8a1.5 1.5 0 0 1 2.1 0l4.6 4.6a1.5 1.5 0 0 1 0 2.1L13.5 19" /><path d="M10.5 8.5 15.5 13.5M8.2 19H20" /></>,
  undo: <><path d="M8 5 3.5 9.5 8 14" /><path d="M3.5 9.5H14a6 6 0 0 1 0 12h-2" /></>,
  redo: <><path d="m16 5 4.5 4.5L16 14" /><path d="M20.5 9.5H10a6 6 0 0 0 0 12h2" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  expand: <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />,
  shrink: <path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5" />,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.2 3h-4.4l-.4 2.7a7 7 0 0 0-2 1.2L5 5.9 3 9.3l2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.7h4.4l.4-2.7a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z" /></>,
  mic: <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7" /></>,
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="2.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  fit: <><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" /><rect x="8" y="8" width="8" height="8" rx="1.5" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6.5 7l.8 12h9.4l.8-12M10 11v5M14 11v5" /></>,
  send: <><path d="m21 3-7.2 18-4-7.8L3 9.2 21 3Z" /><path d="M9.8 13.2 21 3" /></>,
  check: <path d="m5 12.5 4.3 4.3L19 6.8" />,
  download: <path d="M12 3.5v11m-4.5-4.4 4.5 4.5 4.5-4.5M4 15v3.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V15" />,
  chevron: <path d="m9 5 7 7-7 7" />,
  sparkle: <><path d="M12 3.5 13.7 8.3 18.5 10 13.7 11.7 12 16.5 10.3 11.7 5.5 10 10.3 8.3 12 3.5Z" /><path d="m18.5 16 .7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" /></>,
  wave: <><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" /></>,
  volume: <><path d="M4 10v4h3.5l4.5 4V6l-4.5 4H4Z" /><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></>,
  memory: <><path d="M6.5 4.5h11A1.5 1.5 0 0 1 19 6v13.5l-6.5-3.5-6.5 3.5V6a1.5 1.5 0 0 1 1.5-1.5Z" /><path d="M8.5 9h7M8.5 12.5h4.5" /></>,
  copy: <><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" /></>,
  board: <><rect x="3.5" y="4.5" width="17" height="14" rx="3" /><path d="M7.5 9h5M7.5 13h2.5" /><path d="m13 14 4.5-4.5" /></>,
  more: <><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" /></>,
};

export function Icon({ name, size = 18, strokeWidth = 1.8 }) {
  return (
    <svg
      className={`dsh-wb-icon dsh-wb-icon-${name}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {P[name] ?? P.board}
    </svg>
  );
}
